# DebugKit内核与探针开发手册

使用 `agi.local/debugkit` 装配运行时，使用 `agi.local/debugkit/contract` 描述图、材料引用、事件和命令。在 4060 上按[快速上手](04-快速上手-5分钟搭建第一个AIP.md)第 1 步配置模块，在新建的项目中保存以下 `main.go`。

## 安装转发节点

节点把输入引用转交给输出端口。图的外部入口为 `request`，出口为 `result`。

```go
package main

import (
	"context"
	"fmt"
	"log"
	"time"

	"agi.local/debugkit"
	c "agi.local/debugkit/contract"
)

// A forwarding node preserves the caller's immutable material.
type forward struct{}

func (forward) New(c.Ref) (c.Operator, error) { return forward{}, nil }
func (forward) Run(_ context.Context, in c.Call) (c.Result, error) {
	return c.Result{Output: c.Ports{"out": in.Input["in"]}}, nil
}

func main() {
	ctx, stop := context.WithTimeout(context.Background(), 10*time.Second)
	defer stop()
	rt := debugkit.NewMemory()
	if err := rt.Register("forward@1", forward{}); err != nil {
		log.Fatal(err)
	}
	rev := c.Revision{GraphID: "forward", Root: "main", Graphs: map[string]c.Graph{"main": {ID: "main", Nodes: []c.Node{{ID: "x", Kind: c.Native, Target: "forward@1", Inputs: []string{"in"}, Outputs: []string{"out"}}}}}, Bindings: map[string]c.Boundary{"main": {Inputs: map[string][]c.Endpoint{"request": {{Node: "x", Port: "in"}}}, Outputs: map[string][]c.Endpoint{"result": {{Node: "x", Port: "out"}}}}}}
	if err := rt.Install(ctx, rev); err != nil {
		log.Fatal(err)
	}
	input, err := rt.Materials().Put(ctx, []byte("shared"))
	if err != nil {
		log.Fatal(err)
	}
	req := c.StartRequest{GraphID: "forward", Entry: "request", Input: input, RequestID: "one", BreakBefore: []string{"x"}}
	run, err := rt.Control().Start(ctx, req)
	if err != nil {
		log.Fatal(err)
	}
	watch, cancel := context.WithCancel(ctx)
	defer cancel()
	events, err := rt.Control().Watch(watch, run, 0)
	if err != nil {
		log.Fatal(err)
	}
	for e := range events {
		if e.Pause != "" {
			cancel()
			_, err = rt.Control().Apply(ctx, c.Command{
				At: e.At, Action: c.Continue, Expected: e.Seq, ID: "resume",
			})
			if err != nil {
				log.Fatal(err)
			}
			break
		}
	}
	out, err := rt.Wait(ctx, run)
	if err != nil {
		log.Fatal(err)
	}
	data, err := rt.Materials().Get(ctx, out["result"][0])
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(data))
	if err := rt.Release(ctx, run); err != nil {
		log.Fatal(err)
	}
}
```

运行 `go run -mod=mod .`。预期打印 `shared`。`Register` 的键必须与节点的 `Target` 一致。`Install` 校验组件和图引用，安装失败时保留原入口。托管装配使用 `debugkit.Open`，设置 `Managed: true` 时须提供 `Binder`。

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
    log.Fatal(err)
}
snapshot, err := rt.Materials().Get(ctx, view)
if err != nil {
    log.Fatal(err)
}
fmt.Println(seq, len(snapshot))
if dbg, ok := ctl.(c.DebugControl); ok {
    history, err := dbg.History(ctx, run, seq)
    if err != nil {
        log.Fatal(err)
    }
    fmt.Println(history)
}
```

`View` 返回只读引用和序号。`Watch(ctx, run, seq)` 从该序号之后续读。消费完成后保存 `Event.Seq`。归档后遇到 `ErrCursorExpired` 时重新获取快照。取消订阅或取消 `Wait` 只结束当前调用。读取完输出后再释放运行。

## 使用 DebugControl

通过类型断言检查控制器是否支持扩展接口。`History` 读取截至给定序号的历史。`Compare` 接收 `Snapshot`、目标引用和预算，返回比较结果引用。`Resume` 用命令 ID 和 `Guard` 恢复原活动。重新计算已提交结果时调用 `ForkRun`，传入 ID、基础快照、地址、目标和策略引用，保存返回的新运行 ID。空策略禁止新增外部操作。

## 相关文档

[开发站总览](00-README-开发站总览.md) · [① SDK](01-OfficeOS-SDK核心契约手册.md) · [② AIP Boot](03-AIP-Boot框架开发者手册.md) · [快速上手](04-快速上手-5分钟搭建第一个AIP.md) · [④ 提示词](05-提示词架构与编写方法论.md) · [③ 前端实时框架（规划中）](06-AIP前端实时框架架构边界.md)
