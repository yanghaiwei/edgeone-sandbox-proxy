type RpcBody = {
  api: string
  args?: unknown[]
  params?: Record<string, unknown>
}

/**
 * EdgeOne Makers Agent 入口：
 * POST /sandbox
 *
 * 请求示例：
 * {
 *   "api": "commands.run",
 *   "args": ["echo hello", { "timeout": 10 }]
 * }
 */
export async function onRequest(context: any) {
  const body = await readJson<RpcBody>(context.request)
  const { api, args = [], params = {} } = body

  if (!api) {
    return json({ error: 'Missing required field: api' }, 400)
  }

  try {
    const result = await callSandboxApi(context.sandbox, api, args, params)

    // 成功响应不做二次包装，原样返回官方 API 的返回值
    return json(result)
  } catch (error: any) {
    // 仅错误场景做 HTTP 化，避免调用方拿不到错误信息
    return json(
      {
        error: error?.message ?? String(error),
        code: error?.code,
        stack: error?.stack
      },
      statusOf(error)
    )
  }
}

/**
 * 映射所有官方 sandbox 相关 API。
 *
 * 支持两种入参形式：
 * 1. args: 按官方方法参数顺序透传
 * 2. params: 给常用 REST/RPC 调用提供具名参数
 */
async function callSandboxApi(
  sandbox: any,
  api: string,
  args: unknown[],
  params: Record<string, unknown>
) {
  switch (api) {
    // ---------- instance control ----------
    case 'getHost':
    case 'sandbox.getHost':
      return sandbox.getHost(first(args, params.port))

    case 'envdAccessToken':
    case 'sandbox.envdAccessToken':
      return sandbox.envdAccessToken

    case 'getInfo':
    case 'sandbox.getInfo':
      return sandbox.getInfo()

    case 'extendTimeout':
    case 'sandbox.extendTimeout':
      return sandbox.extendTimeout(first(args, params.seconds))

    case 'kill':
    case 'sandbox.kill':
      return sandbox.kill()

    // ---------- commands ----------
    case 'commands.run':
    case 'sandbox.commands.run':
      return sandbox.commands.run(
        first(args, params.cmd),
        second(args, pick(params, ['cwd', 'env', 'user', 'timeout']))
      )

    // ---------- files ----------
    case 'files.read':
    case 'sandbox.files.read':
      return sandbox.files.read(first(args, params.path))

    case 'files.write':
    case 'sandbox.files.write':
      return sandbox.files.write(
        first(args, params.path),
        second(args, params.content)
      )

    case 'files.list':
    case 'sandbox.files.list':
      return sandbox.files.list(first(args, params.path))

    case 'files.exists':
    case 'sandbox.files.exists':
      return sandbox.files.exists(first(args, params.path))

    case 'files.remove':
    case 'sandbox.files.remove':
      return sandbox.files.remove(first(args, params.path))

    case 'files.makeDir':
    case 'files.mkdir':
    case 'sandbox.files.makeDir':
      return sandbox.files.makeDir(first(args, params.path))

    // ---------- browser ----------
    case 'browser.cdpUrl':
    case 'sandbox.browser.cdpUrl':
      return sandbox.browser.cdpUrl

    case 'browser.liveUrl':
    case 'sandbox.browser.liveUrl':
      return sandbox.browser.liveUrl

    case 'browser.goto':
    case 'sandbox.browser.goto':
      return sandbox.browser.goto(first(args, params.url))

    case 'browser.screenshot':
    case 'sandbox.browser.screenshot':
      return sandbox.browser.screenshot(
        first(args, pick(params, ['fullPage']))
      )

    case 'browser.click':
    case 'sandbox.browser.click':
      return sandbox.browser.click(first(args, params.selector))

    case 'browser.type':
    case 'sandbox.browser.type':
      return sandbox.browser.type(
        first(args, params.selector),
        second(args, params.text)
      )

    case 'browser.evaluate':
    case 'sandbox.browser.evaluate':
      return sandbox.browser.evaluate(first(args, params.script))

    case 'browser.getContent':
    case 'sandbox.browser.getContent':
      return sandbox.browser.getContent()

    case 'browser.close':
    case 'sandbox.browser.close':
      return sandbox.browser.close()

    // ---------- runCode ----------
    case 'runCode':
    case 'sandbox.runCode':
      return sandbox.runCode(
        first(args, params.code),
        second(args, pick(params, ['language', 'timeout']))
      )

    default:
      return Promise.reject(new Error(`Unsupported sandbox api: ${api}`))
  }
}

/** 读取 JSON，空 body 时返回空对象 */
async function readJson<T>(request: Request): Promise<T> {
  const text = await request.text()
  return text ? JSON.parse(text) : ({} as T)
}

/** JSON Response 简写 */
function json(data: unknown, status = 200) {
  return Response.json(data, { status })
}

/** 从 args[0] 或 params 字段中取第一个参数 */
function first(args: unknown[], fallback: unknown) {
  return args.length > 0 ? args[0] : fallback
}

/** 从 args[1] 或 params 字段中取第二个参数 */
function second(args: unknown[], fallback: unknown) {
  return args.length > 1 ? args[1] : fallback
}

/** 只保留已传入的 option 字段，避免覆盖官方默认值 */
function pick(source: Record<string, unknown>, keys: string[]) {
  const picked: Record<string, unknown> = {}

  for (const key of keys) {
    if (source[key] !== undefined) {
      picked[key] = source[key]
    }
  }

  return Object.keys(picked).length ? picked : undefined
}

/** 尽量复用错误对象里的 HTTP 状态，否则统一 500 */
function statusOf(error: any) {
  return Number.isInteger(error?.status) ? error.status : 500
}
