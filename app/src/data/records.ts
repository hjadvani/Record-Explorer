import { useExecuteWorkflowNodeMutation } from '@unifyapps/app-builder-sdk/hooks/workflow'

const AUTOMATION_ID = '66ed1b016d04095e3efd9dca'
const DATA_SOURCE_ID = 'e_6a68a30ef2e35c4992aa3bcc'
const RESOURCE_VERSION = 5613

const INTERNALS = {
  m: 'BUILDER',
  s: 'global-page-of-code-builder',
  c: 'PLATFORM',
  p: 'browser',
} as const

export type RecordRow = Record<string, unknown>

type ExecuteResponse = {
  objects?: Array<{ properties?: RecordRow }>
  total?: number
}

export type LoadParams = {
  entity: string
  pageSize: number
  offset: number
  searchQuery?: string
}

export function useRecords() {
  const { mutateAsync, data, isPending, error, reset } = useExecuteWorkflowNodeMutation()

  const run = ({ entity, pageSize, offset, searchQuery }: LoadParams) =>
    mutateAsync({
      data: {
        context: {
          appName: 'callables',
          resourceName: 'callables_call_automation',
          resourceVersion: RESOURCE_VERSION,
        },
        id: DATA_SOURCE_ID,
        inputs: {
          automationId: AUTOMATION_ID,
          version: '-1',
          runtimeConnections: {},
          parameters: {
            __internals__: INTERNALS,
            entity,
            pageSize: String(pageSize),
            offset: String(offset),
            searchQuery: searchQuery ?? '',
          },
          synchronous: true,
        },
        options: {},
      },
    })

  const response = (data?.response ?? {}) as ExecuteResponse
  const rows: RecordRow[] = (response.objects ?? []).map((obj) => obj.properties ?? {})
  const total = typeof response.total === 'number' ? response.total : rows.length

  return { run, rows, total, isPending, error, reset }
}
