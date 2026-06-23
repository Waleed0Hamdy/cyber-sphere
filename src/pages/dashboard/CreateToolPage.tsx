import React, { useEffect, useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import api from '../../api/axios'

const difficulties = ['Beginner', 'Intermediate', 'Advanced']

const commandSchema = yup.object({
  name: yup.string().required('Command name is required'),
  description: yup.string().required('Command description is required'),
  syntax: yup.string().required('Syntax is required'),
  example: yup.string().required('Example is required'),
})

const schema = yup.object({
  name: yup.string().required('Tool name is required'),
  description: yup.string().required('Tool description is required'),
  categoryId: yup.string().required('Category is required'),
  difficulty: yup.string().required('Difficulty is required'),
  gitHubUrl: yup
    .string()
    .required('GitHub URL is required')
    .url('Enter a valid URL'),
  tags: yup.string().required('Tags are required'),
  commands: yup
    .array()
    .of(commandSchema)
    .min(1, 'Add at least one command')
    .required(),
})

export type CreateToolFormValues = {
  name: string
  description: string
  categoryId: string
  difficulty: string
  gitHubUrl: string
  tags: string
  commands: Array<{
    name: string
    description: string
    syntax: string
    example: string
  }>
}

type Category = {
  id: string
  name: string
}

export default function CreateToolPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [successMessage, setSuccessMessage] = useState<string>('')
  const [pendingTool, setPendingTool] = useState<null | {
    name: string
    categoryName: string
    difficulty: string
    status: string
  }>(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateToolFormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      categoryId: '',
      difficulty: difficulties[0],
      gitHubUrl: '',
      tags: '',
      commands: [
        {
          name: '',
          description: '',
          syntax: '',
          example: '',
        },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'commands',
  })

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await api.get<Category[]>('/marketplace/categories')
        const categoryList = response.data || []
        setCategories(categoryList)
        if (categoryList.length > 0) {
          setValue('categoryId', categoryList[0].id)
        }
      } catch (error) {
        console.error('Failed to load categories', error)
      }
    }

    loadCategories()
  }, [setValue])

  const onSubmit = async (values: CreateToolFormValues) => {
    setSuccessMessage('')
    setPendingTool(null)

    const difficultyLevel = difficulties.indexOf(values.difficulty)

    const payload = {
      name: values.name,
      description: values.description,
      categoryId: values.categoryId,
      difficultyLevel,
      gitHubUrl: values.gitHubUrl,
      tags: values.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      commands: values.commands.map((command) => ({
        name: command.name,
        description: command.description,
        syntax: command.syntax,
        example: command.example,
      })),
    }

    try {
      const response = await api.post('/tools', payload)
      const createdTool = response.data

      setSuccessMessage('Tool submitted successfully and is pending approval.')
      setPendingTool({
        name: createdTool.name || payload.name,
        categoryName:
          categories.find((cat) => cat.id === values.categoryId)?.name || 'Unknown',
        difficulty: values.difficulty,
        status: 'Pending Approval',
      })
      reset({
        name: '',
        description: '',
        categoryId: categories[0]?.id || '',
        difficulty: difficulties[0],
        gitHubUrl: '',
        tags: '',
        commands: [
          {
            name: '',
            description: '',
            syntax: '',
            example: '',
          },
        ],
      })
    } catch (error: any) {
      console.error('Submission error:', error.response?.data || error)
      setSuccessMessage(
        error?.response?.data?.message || 'Unable to submit tool. Please try again.'
      )
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 rounded-3xl border border-slate-800 bg-slate-950/80 p-8 shadow-xl shadow-slate-950/20">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Tool Submission</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Create New Tool</h1>
          <p className="mt-2 text-sm text-slate-400">
            Submit your tool for review. Use the command builder below to describe how the tool operates.
          </p>
        </div>

        {successMessage ? (
          <div className="mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            {successMessage}
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <label className="block text-sm text-slate-300">
              Name
              <input
                {...register('name')}
                className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                placeholder="Tool name"
              />
              {errors.name && <p className="mt-2 text-xs text-rose-400">{errors.name.message}</p>}
            </label>

            <label className="block text-sm text-slate-300">
              Category
              <select
                {...register('categoryId')}
                className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                disabled={categories.length === 0}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id} className="bg-slate-950">
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-2 text-xs text-rose-400">{errors.categoryId.message}</p>
              )}
            </label>
          </div>

          <label className="block text-sm text-slate-300">
            Description
            <textarea
              {...register('description')}
              rows={4}
              className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
              placeholder="Describe the tool and its use cases"
            />
            {errors.description && (
              <p className="mt-2 text-xs text-rose-400">{errors.description.message}</p>
            )}
          </label>

          <div className="grid gap-6 lg:grid-cols-2">
            <label className="block text-sm text-slate-300">
              Difficulty
              <select
                {...register('difficulty')}
                className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
              >
                {difficulties.map((level) => (
                  <option key={level} value={level} className="bg-slate-950">
                    {level}
                  </option>
                ))}
              </select>
              {errors.difficulty && (
                <p className="mt-2 text-xs text-rose-400">{errors.difficulty.message}</p>
              )}
            </label>

            <label className="block text-sm text-slate-300">
              GitHub URL
              <input
                {...register('gitHubUrl')}
                className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                placeholder="https://github.com/your-repo"
              />
              {errors.gitHubUrl && (
                <p className="mt-2 text-xs text-rose-400">{errors.gitHubUrl.message}</p>
              )}
            </label>
          </div>

          <label className="block text-sm text-slate-300">
            Tags (comma-separated)
            <input
              {...register('tags')}
              className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
              placeholder="example: scanner, pentest, automation"
            />
            {errors.tags && <p className="mt-2 text-xs text-rose-400">{errors.tags.message}</p>}
          </label>

          <section className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Commands</h2>
                <p className="text-sm text-slate-400">Add one or more commands for this tool.</p>
              </div>
              <button
                type="button"
                onClick={() => append({ name: '', description: '', syntax: '', example: '' })}
                className="rounded-full border border-cyan-600 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-600/10"
              >
                Add Command
              </button>
            </div>

            <div className="space-y-6">
              {fields.map((field, index) => (
                <div key={field.id} className="rounded-3xl border border-slate-800 bg-slate-900 p-5">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <p className="font-semibold text-white">Command {index + 1}</p>
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-sm font-medium text-rose-400 transition hover:text-rose-200"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <label className="block text-sm text-slate-300">
                      Name
                      <input
                        {...register(`commands.${index}.name` as const)}
                        className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                        placeholder="Command name"
                      />
                      {errors.commands?.[index]?.name && (
                        <p className="mt-2 text-xs text-rose-400">{errors.commands[index]?.name?.message}</p>
                      )}
                    </label>
                    <label className="block text-sm text-slate-300">
                      Syntax
                      <input
                        {...register(`commands.${index}.syntax` as const)}
                        className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                        placeholder="Command syntax"
                      />
                      {errors.commands?.[index]?.syntax && (
                        <p className="mt-2 text-xs text-rose-400">{errors.commands[index]?.syntax?.message}</p>
                      )}
                    </label>
                  </div>

                  <label className="block text-sm text-slate-300">
                    Description
                    <textarea
                      {...register(`commands.${index}.description` as const)}
                      rows={2}
                      className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                      placeholder="Command description"
                    />
                    {errors.commands?.[index]?.description && (
                      <p className="mt-2 text-xs text-rose-400">{errors.commands[index]?.description?.message}</p>
                    )}
                  </label>

                  <label className="block text-sm text-slate-300">
                    Example
                    <textarea
                      {...register(`commands.${index}.example` as const)}
                      rows={2}
                      className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                      placeholder="Example usage"
                    />
                    {errors.commands?.[index]?.example && (
                      <p className="mt-2 text-xs text-rose-400">{errors.commands[index]?.example?.message}</p>
                    )}
                  </label>
                </div>
              ))}
            </div>
          </section>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-2xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Tool'}
          </button>
        </form>
      </div>

      {pendingTool ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6 shadow-xl shadow-slate-950/20">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Pending Approval</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">{pendingTool.name}</h2>
            </div>
            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-300">
              {pendingTool.status}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Category</p>
              <p className="mt-2 text-sm text-slate-100">{pendingTool.categoryName}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Difficulty</p>
              <p className="mt-2 text-sm text-slate-100">{pendingTool.difficulty}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

