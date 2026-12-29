package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"agi.local/office-v6/bus"
	"agi.local/office-v6/federation"
	"agi.local/office-v6/fhs"
	"agi.local/office-v6/gateway"
	"agi.local/office-v6/internal/v6ctl"
)

func main() {
	if err := run(os.Args[1:], os.Stdout); err != nil {
		if errors.Is(err, errDoctorFailed) {
			os.Exit(1)
		}
		log.Fatal(err)
	}
}

func run(args []string, out io.Writer) error {
	op := "serve"
	if len(args) > 0 && !strings.HasPrefix(args[0], "-") {
		switch args[0] {
		case "doctor":
			return doctor(args[1:], out)
		case "stage", "serve", "ticket":
			op, args = args[0], args[1:]
		default:
			return v6ctl.Run(args, out)
		}
	}
	flags := flag.NewFlagSet("office-v6", flag.ContinueOnError)
	flags.Usage = func() {
		fmt.Fprintln(flags.Output(), "office-v6 [serve|stage|ticket] [options]")
		flags.PrintDefaults()
		_ = v6ctl.Run([]string{"help"}, flags.Output())
	}
	root := flags.String("root", "", "absolute dedicated OfficeOS root")
	initRoot := flags.Bool("init", false, "create the seven directories and exit")
	pub := flags.String("pub", "", "trusted raw Ed25519 public key file")
	check := flags.Bool("check", false, "verify local registrations and exit")
	pkg := flags.String("package", "", "signed .aip.tar.gz for stage")
	asset := flags.String("asset", "", "manifest path for ticket")
	stdin := flags.Bool("exit-on-eof", false, "shut down when stdin closes")
	baseline := flags.Int64("used", 0, "billing period usage in bytes")
	port := flags.Int("port", 18609, "loopback HTTP port")
	var fed federation.Config
	nodes := flags.String("nodes", "", "trusted federation nodes (default ROOT/etc/nodes.json)")
	flags.StringVar(&fed.QuotaFile, "quota-file", os.Getenv("OFFICE_SG_QUOTA_FILE"), "N32 Singapore outbound quota snapshot")
	flags.StringVar(&fed.HostlockFile, "hostlock", "", "4060 hostlock snapshot (overrides heartbeat slots)")
	flags.IntVar(&fed.MaxSlots, "max-slots", 6, "capacity for hostlock records without a limit")
	flags.DurationVar(&fed.StaleAfter, "stale", 90*time.Second, "node and slot expiry")
	if err := flags.Parse(args); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return nil
		}
		return err
	}
	if *initRoot && *check || flags.NArg() != 0 || *port < 0 || (op != "serve" && (*initRoot || *check)) || *port > 65535 {
		return errors.New("invalid arguments")
	}
	r, err := fhs.Open(*root, *initRoot)
	if err != nil {
		return err
	}
	defer r.Close()
	if *initRoot {
		return nil
	}
	if op == "ticket" {
		return issue(r, *asset, out)
	}
	key, err := os.ReadFile(*pub)
	if err != nil {
		return err
	}
	c, err := gateway.New(r, key)
	if err != nil {
		return err
	}
	if op == "stage" {
		proof, err := c.Stage(*pkg)
		if err != nil {
			return err
		}
		return json.NewEncoder(out).Encode(proof)
	}
	if *check {
		l, err := c.List()
		if err != nil {
			return err
		}
		for i := range l.Items {
			if svc := l.Items[i].Service; svc != nil {
				svc.Args = nil
			}
		}
		if err = json.NewEncoder(out).Encode(l); err != nil {
			return err
		}
		if l.Partial {
			return errors.New("incomplete catalog")
		}
		return nil
	}
	engine, err := loadFederation(r, *nodes, fed)
	if err != nil {
		return fmt.Errorf("federation: %w", err)
	}
	ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer cancel()
	events := bus.New(64)
	go func() {
		err := events.Subscribe(ctx, "portal.view", func(b []byte) error { log.Print(string(b)); return nil })
		if err != nil && !errors.Is(err, context.Canceled) {
			log.Print(err)
		}
	}()
	ln, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", *port))
	if err != nil {
		return err
	}
	defer ln.Close()
	handler, closeAll, err := assemble(r, c, events, "http://"+ln.Addr().String(), *baseline, engine)
	if err != nil {
		return err
	}
	defer closeAll()
	srv := &http.Server{Handler: handler, ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 30 * time.Second, IdleTimeout: time.Minute}
	if *stdin {
		go func() { io.Copy(io.Discard, os.Stdin); cancel() }()
	}
	fmt.Fprintln(out, "http://"+ln.Addr().String())
	done := make(chan error, 1)
	go func() { done <- srv.Serve(ln) }()
	select {
	case err := <-done:
		return err
	case <-ctx.Done():
		stop, release := context.WithTimeout(context.Background(), 10*time.Second)
		defer release()
		return srv.Shutdown(stop)
	}
}
