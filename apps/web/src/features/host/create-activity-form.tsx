import { CATEGORIES, CreateActivityInputSchema, type CategorySlug } from '@cabs/contract'
import { toORPCError } from '@orpc/client'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import * as z from 'zod'

import { ActionButton } from '#/components/action'
import { Field, SelectInput, TextArea, TextInput } from '#/components/field'
import { Page, PageHeading, Panel } from '#/components/page'
import { orpc } from '#/orpc/client'

const capacitySchema = z.number().int().min(2, 'At least 2 spots').max(500, 'At most 500')

const startingValues = {
  title: '',
  category: 'running' as CategorySlug,
  locationName: '',
  startsAt: '',
  endsAt: '',
  capacity: 4,
  description: '',
}

function firstError(errors: unknown[]) {
  const error = errors[0] as { message?: string } | string | undefined
  if (!error) return undefined
  return typeof error === 'string' ? error : error.message
}

/** Contract errors come back with a path; keep the first message per field. */
function fieldErrors(issues: z.ZodError['issues']) {
  const map: Record<string, string> = {}
  for (const issue of issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!map[key]) map[key] = issue.message
  }
  return map
}

export function CreateActivityForm() {
  const navigate = useNavigate()
  const create = useMutation(orpc.activities.create.mutationOptions())

  const form = useForm({
    defaultValues: startingValues,
    validators: {
      onChange: ({ value }) => {
        const result = CreateActivityInputSchema.safeParse({
          ...value,
          capacity: Number(value.capacity),
          startsAt: value.startsAt,
          endsAt: value.endsAt || null,
        })
        if (result.success) return undefined
        return { fields: fieldErrors(result.error.issues) as never }
      },
    },
    onSubmit: async ({ value }) => {
      try {
        const created = await create.mutateAsync({
          title: value.title.trim(),
          category: value.category,
          locationName: value.locationName.trim(),
          startsAt: new Date(value.startsAt),
          endsAt: value.endsAt ? new Date(value.endsAt) : null,
          capacity: Number(value.capacity),
          description: value.description.trim(),
        })
        toast.success('Your activity is live.')
        await navigate({
          to: '/activities/$activityId',
          params: { activityId: created.id },
        })
      } catch (error) {
        const failure = toORPCError(error)
        toast.error(
          failure.defined
            ? failure.message
            : 'Could not create the activity. Please try again in a moment.',
        )
      }
    },
  })

  return (
    <Page>
      <PageHeading
        kicker="Host"
        title="Create an activity"
        description="Add enough detail for people to decide if they can join."
      />

      <form
        data-testid="create-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <Panel className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <form.Field
              name="title"
              validators={{ onChange: CreateActivityInputSchema.shape.title }}
            >
              {(field) => (
                <Field
                  label="Activity name"
                  htmlFor={field.name}
                  error={firstError(field.state.meta.errors)}
                >
                  <TextInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="Saturday Shakeout"
                    autoComplete="off"
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="category">
              {(field) => (
                <Field label="Category" htmlFor={field.name}>
                  <SelectInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value as CategorySlug)}
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.label}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
              )}
            </form.Field>

            <form.Field name="startsAt">
              {(field) => (
                <Field
                  label="Date and time"
                  htmlFor={field.name}
                  hint="Jakarta time (WIB)"
                  error={firstError(field.state.meta.errors)}
                >
                  <TextInput
                    id={field.name}
                    name={field.name}
                    type="datetime-local"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="endsAt">
              {(field) => (
                <Field
                  label="Ends at (optional)"
                  htmlFor={field.name}
                  error={firstError(field.state.meta.errors)}
                >
                  <TextInput
                    id={field.name}
                    name={field.name}
                    type="datetime-local"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </Field>
              )}
            </form.Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
            <form.Field
              name="locationName"
              validators={{ onChange: CreateActivityInputSchema.shape.locationName }}
            >
              {(field) => (
                <Field
                  label="Meeting point"
                  htmlFor={field.name}
                  error={firstError(field.state.meta.errors)}
                >
                  <TextInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="GBK Gate 5, Jakarta"
                    autoComplete="off"
                  />
                </Field>
              )}
            </form.Field>

            <form.Field name="capacity" validators={{ onChange: capacitySchema }}>
              {(field) => (
                <Field
                  label="Participant spots"
                  htmlFor={field.name}
                  hint="Includes you"
                  error={firstError(field.state.meta.errors)}
                >
                  <TextInput
                    id={field.name}
                    name={field.name}
                    type="number"
                    min={2}
                    max={500}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(Number(event.target.value))}
                  />
                </Field>
              )}
            </form.Field>
          </div>

          <form.Field
            name="description"
            validators={{ onChange: z.string().max(4000, 'Keep it under 4000 characters') }}
          >
            {(field) => (
              <Field
                label="What should people know?"
                htmlFor={field.name}
                hint="Pace, ticket, what to bring, where exactly to meet."
                error={firstError(field.state.meta.errors)}
              >
                <TextArea
                  id={field.name}
                  name={field.name}
                  rows={4}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="We'll run one easy loop and grab coffee afterward. First-timers welcome."
                />
              </Field>
            )}
          </form.Field>

          <div className="flex flex-wrap items-center gap-3 border-t-2 border-dashed border-ink/20 pt-5">
            <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
              {([canSubmit, isSubmitting]) => (
                <ActionButton type="submit" disabled={!canSubmit || isSubmitting}>
                  {isSubmitting ? 'Publishing…' : 'Publish activity'}
                </ActionButton>
              )}
            </form.Subscribe>
            <ActionButton variant="cream" onClick={() => void navigate({ to: '/me' })}>
              Back to my activities
            </ActionButton>
          </div>
        </Panel>
      </form>
    </Page>
  )
}
