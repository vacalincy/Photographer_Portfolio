type CloudflareEnv = {
  WEB3FORMS_KEY?: string
}

type PagesContext = {
  env: CloudflareEnv
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const key = (context.env.WEB3FORMS_KEY || '').trim()
  if (key) {
    return Response.json({ provider: 'web3forms', accessKey: key })
  }
  return Response.json({ provider: 'none' }, { status: 404 })
}
