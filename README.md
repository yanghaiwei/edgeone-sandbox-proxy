# EdgeOne Sandbox Proxy

把 EdgeOne Makers Agents 的 `context.sandbox.*` API 对外映射为一个统一 RPC 接口。

## 本地启动

```bash
npm install -g edgeone
edgeone makers dev
```

默认访问：

```txt
POST http://localhost:8080/sandbox
```

所有请求都建议携带：

```txt
Makers-Conversation-Id: conv_xxxxx
Content-Type: application/json
```

## 请求格式

```json
{
  "api": "commands.run",
  "args": ["echo hello", { "timeout": 10 }]
}
```

也支持具名参数：

```json
{
  "api": "commands.run",
  "params": {
    "cmd": "echo hello",
    "timeout": 10
  }
}
```

## 示例

### 执行 Shell

```bash
curl -X POST http://localhost:8080/sandbox \
  -H 'Content-Type: application/json' \
  -H 'Makers-Conversation-Id: conv_demo_001' \
  -d '{
    "api": "commands.run",
    "args": ["echo hello", { "timeout": 10 }]
  }'
```

### 写文件

```bash
curl -X POST http://localhost:8080/sandbox \
  -H 'Content-Type: application/json' \
  -H 'Makers-Conversation-Id: conv_demo_001' \
  -d '{
    "api": "files.write",
    "params": {
      "path": "/work/hello.txt",
      "content": "hello edgeone"
    }
  }'
```

### 读文件

```bash
curl -X POST http://localhost:8080/sandbox \
  -H 'Content-Type: application/json' \
  -H 'Makers-Conversation-Id: conv_demo_001' \
  -d '{
    "api": "files.read",
    "params": {
      "path": "/work/hello.txt"
    }
  }'
```

### 浏览器访问页面

```bash
curl -X POST http://localhost:8080/sandbox \
  -H 'Content-Type: application/json' \
  -H 'Makers-Conversation-Id: conv_demo_001' \
  -d '{
    "api": "browser.goto",
    "params": {
      "url": "https://example.com"
    }
  }'
```

### 运行代码

```bash
curl -X POST http://localhost:8080/sandbox \
  -H 'Content-Type: application/json' \
  -H 'Makers-Conversation-Id: conv_demo_001' \
  -d '{
    "api": "runCode",
    "params": {
      "code": "print(1 + 1)",
      "language": "python",
      "timeout": 30
    }
  }'
```

## 已映射 API

- `getHost`
- `envdAccessToken`
- `getInfo`
- `extendTimeout`
- `kill`
- `commands.run`
- `files.read`
- `files.write`
- `files.list`
- `files.exists`
- `files.remove`
- `files.makeDir`
- `browser.cdpUrl`
- `browser.liveUrl`
- `browser.goto`
- `browser.screenshot`
- `browser.click`
- `browser.type`
- `browser.evaluate`
- `browser.getContent`
- `browser.close`
- `runCode`
