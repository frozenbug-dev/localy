import {McpServer} from '@modelcontextprotocol/server'

import type {McpPrincipal} from './define-tool'
import {adminTools} from './tools/admin.tools'
import {keyTools} from './tools/keys.tools'
import {readTools} from './tools/read.tools'
import {translateTools} from './tools/translate.tools'

const tools = [...readTools, ...translateTools, ...keyTools, ...adminTools]

const instructions = `Localy manages app translations: workspaces contain projects; a project has languages (one is the base language keys are written in), namespaces (each published as its own folder of files) and keys with one translation per language.

- Call get_project first: it lists the languages, namespaces, your role and the languages you can translate.
- Before creating keys, look for existing ones with get_keys or search_keys and reuse them.
- Key names are dotted paths, e.g. \`settings.profile.title\`. Give new keys a description for translators.
- To translate, page through list_missing_translations and write results with set_translations.
- Translations are verified by people reviewing them in Localy; keys list unverified languages in \`unverified\`. Everything you write starts unverified, and verification can't be changed here.
- Batch tools report each item's result; retry only the failed ones.`

/** A fresh server per request (stateless HTTP), with every tool bound to the calling user. */
export function createLocalyMcpServer(principal: McpPrincipal) {
  const server = new McpServer({name: 'localy', version: '1.0.0'}, {instructions})
  for (const tool of tools) tool.register(server, principal)
  return server
}
