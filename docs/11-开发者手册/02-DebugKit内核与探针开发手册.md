# DebugKit内核与探针开发手册

使用 `agi.local/debugkit` 装配运行时，使用 `agi.local/debugkit/contract` 描述图、材料引用、事件和命令。以下示例对应 `debugkit/runtime_test.go` 的 `TestRunLifecycle`。在独立 Go 项目中将 `agi.local/debugkit` 和 `agi.local/office-contract` 分别替换到本地 `debugkit` 和 `office-contract` 目录。

## 安装转发节点

将以下内容保存为 `forward_test.go`。节点把输入引用转交给输出端口。图的外部入口为 `request`，出口为 `result`。

```go
package demo

import (
	"context"
	"fmt"
	"testing"

	"agi.local/debugkit"
	c "agi.local/debugkit/contract"
)

// A forwarding node preserves the caller's immutable material.
type forward struct{}

func (forward) New(c.Ref) (c.Operator, error) { return forward{}, nil }
func (forward) Run(_ context.Context, in c.Call) (c.Result, error) {
	return c.Result{Output: c.Ports{"out": in.Input["in"]}}, nil
}

func TestForward(t *testing.T) {
	ctx := t.Context()
	rt := debugkit.NewMemory()
	if err := rt.Register("forward@1", forward{}); err != nil {
		t.Fatal(err)
	}
	rev := c.Revision{GraphID: "forward", Root: "main", Graphs: map[string]c.Graph{"main": {ID: "main", Nodes: []c.Node{{ID: "x", Kind: c.Native, Target: "forward@1", Inputs: []string{"in"}, Outputs: []string{"out"}}}}}, Bindings: map[string]c.Boundary{"main": {Inputs: map[string][]c.Endpoint{"request": {{Node: "x", Port: "in"}}}, Outputs: map[string][]c.Endpoint{"result": {{Node: "x", Port: "out"}}}}}}
	if err := rt.Install(ctx, rev); err != nil {
		t.Fatal(err)
	}
	input, err := rt.Materials().Put(ctx, []byte("shared"))
	if err != nil {
		t.Fatal(err)
	}
	req := c.StartRequest{GraphID: "forward", Entry: "request", Input: input, RequestID: "one", BreakBefore: []string{"x"}}
	run, err := rt.Control().Start(ctx, req)
	if err != nil {
		t.Fatal(err)
	}
	watch, cancel := context.WithCancel(ctx)
	defer cancel()
	events, err := rt.Control().Watch(watch, run, 0)
	if err != nil {
		t.Fatal(err)
	}
	for e := range events {
		if e.Pause != "" {
			cancel()
			_, err = rt.Control().Apply(ctx, c.Command{
				At: e.At, Action: c.Continue, Expected: e.Seq, ID: "resume",
			})
			if err != nil {
				t.Fatal(err)
			}
			break
		}
	}
	out, err := rt.Wait(ctx, run)
	if err != nil {
		t.Fatal(err)
	}
	data, err := rt.Materials().Get(ctx, out["result"][0])
	if err != nil {
		t.Fatal(err)
	}
	fmt.Println(string(data))
	if err := rt.Release(ctx, run); err != nil {
		t.Fatal(err)
	}
}
```

运行 `go test -v -run '^TestForward$' -timeout 10s`。预期打印 `shared`。`Register` 的键必须与节点的 `Target` 一致。`Install` 校验组件和图引用，安装失败时保留原入口。托管装配使用 `debugkit.Open`，设置 `Managed: true` 时须提供 `Binder`。

## 设置断点

示例中的 `BreakBefore` 在领取输入后、执行前暂停。需要在提交前检查结果时，在调用 `Start` 前用以下代码替换断点设置。

```go
req.BreakBefore = nil
req.Breakpoints = []c.Breakpoint{
    {At: c.Address{Node: "x"}, Point: c.BeforeCommit},
}
```

`BeforeTake` 在领取前暂停，`AfterCommit` 在提交后暂停。可通过 `At.Scope` 限定路径，通过 `Instance`、`Opportunity` 和 `Batch` 缩小范围。运行中使用 `Apply` 提交命令。同一运行内命令 ID 用于去重，`Expected` 填目标事件序号。已经越过的边界无法补停。

## 获取快照和续读事件

在 `Start` 成功后调用以下代码。需要处理已发生的暂停时，和完整示例一样从 0 开始读取。

```go
ctl := rt.Control()
view, seq, err := ctl.View(ctx, run)
if err != nil {
    t.Fatal(err)
}
snapshot, err := rt.Materials().Get(ctx, view)
if err != nil {
    t.Fatal(err)
}
t.Log(seq, len(snapshot))
if dbg, ok := ctl.(c.DebugControl); ok {
    history, err := dbg.History(ctx, run, seq)
    if err != nil {
        t.Fatal(err)
    }
    t.Log(history)
}
```

`View` 返回只读引用和序号。`Watch(ctx, run, seq)` 从该序号之后续读。消费完成后保存 `Event.Seq`。归档后遇到 `ErrCursorExpired` 时重新获取快照。取消订阅或取消 `Wait` 只结束当前调用。读取完输出后再释放运行。

## 使用 DebugControl

通过类型断言检查控制器是否支持扩展接口。`History` 读取截至给定序号的历史。`Compare` 接收 `Snapshot`、目标引用和预算，返回比较结果引用。`Resume` 用命令 ID 和 `Guard` 恢复原活动。重新计算已提交结果时调用 `ForkRun`，传入 ID、基础快照、地址、目标和策略引用，保存返回的新运行 ID。空策略禁止新增外部操作。
