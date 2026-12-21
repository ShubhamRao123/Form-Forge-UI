import { AlignLeft, CalendarDays, CheckSquare, FileImage, GripVertical, Heading, Image, Link2, List, Mail, Plus, Save, Share2, Trash2, Type } from 'lucide-react'
import { useState } from 'react'
import type { DragEvent } from 'react'
import { updateForm } from '../api/forms'
import { publishForm } from '../api/forms'
import { useTranslation } from '../context/i18n-context'
import type { FormInput, FormRecord } from '../types'

interface FormBuilderCanvasProps {
  form: FormRecord
  onSaved: (form: FormRecord) => void
  ownerId?: string
}

interface CanvasItem extends FormInput {
  id: string
}

const elements = [
  { id: 'short-answer', name: 'Short answer', detail: 'One line of text', icon: Type, input: { type: 'TextInput', label: 'Short answer', inputType: 'text' } },
  { id: 'long-answer', name: 'Long answer', detail: 'A few sentences', icon: AlignLeft, input: { type: 'Textarea', label: 'Long answer' } },
  { id: 'email', name: 'Email', detail: 'An email address', icon: Mail, input: { type: 'TextInput', label: 'Email address', inputType: 'email' } },
  { id: 'multiple-choice', name: 'Multiple choice', detail: 'Choose one option', icon: List, input: { type: 'Select', label: 'Choose an option', options: ['Option 1', 'Option 2'] } },
  { id: 'checkbox', name: 'Checkbox', detail: 'A yes or no answer', icon: CheckSquare, input: { type: 'Checkbox', label: 'Checkbox question' } },
  { id: 'date', name: 'Date', detail: 'Pick a date', icon: CalendarDays, input: { type: 'Date', label: 'Date' } },
  { id: 'heading', name: 'Heading', detail: 'Introduce a section', icon: Heading, input: { type: 'Heading', content: 'Section heading' } },
  { id: 'image', name: 'Image', detail: 'Display an image', icon: Image, input: { type: 'Image', imageUrl: '', altText: '' } },
  { id: 'image-upload', name: 'Image upload', detail: 'Let respondents upload an image', icon: FileImage, input: { type: 'ImageUpload', label: 'Upload an image' } },
] satisfies Array<{ id: string; name: string; detail: string; icon: typeof Type; input: FormInput }>

function previewFor(item: CanvasItem, t: ReturnType<typeof useTranslation>['t']) {
  if (item.type === 'Heading') {
    return <p className="m-0 px-[7px] py-1.5 text-[17px] font-bold text-ink">{item.content || t('sectionHeading')}</p>
  }
  if (item.type === 'Image') {
    return item.imageUrl
      ? <img className="mt-3 block max-h-[360px] max-w-full rounded-[10px] object-contain" src={item.imageUrl} alt={item.altText || ''} />
      : <div className="mt-[9px] flex min-h-[39px] items-center justify-between rounded-[7px] border border-line bg-paper px-[11px] text-xs text-[#a1aaa4]">{t('addImage')}</div>
  }
  if (item.type === 'ImageUpload') {
    return <div className="mt-[9px] flex min-h-[39px] items-center justify-between rounded-[7px] border border-line bg-paper px-[11px] text-xs text-[#a1aaa4]">{t('uploadPrompt')}</div>
  }
  if (item.type === 'Textarea') {
    return <div className="mt-[9px] flex min-h-[68px] items-start justify-between rounded-[7px] border border-line bg-paper px-[11px] pt-[11px] text-xs text-[#a1aaa4]">{item.placeholder || t('longAnswer')}</div>
  }
  if (item.type === 'Select') {
    return <div className="mt-[9px] flex min-h-[39px] items-center justify-between rounded-[7px] border border-line bg-paper px-[11px] text-xs text-[#a1aaa4]">{item.placeholder || t('chooseOption')} <span>⌄</span></div>
  }
  if (item.type === 'Checkbox') {
    return <div className="flex items-center gap-[7px] px-[7px] pb-1 pt-3 text-xs text-muted"><span className="size-[15px] rounded border border-line" /> {t('yes')}</div>
  }
  if (item.type === 'Date') {
    return <div className="mt-[9px] flex min-h-[39px] items-center justify-between rounded-[7px] border border-line bg-paper px-[11px] text-xs text-[#a1aaa4]">{item.placeholder || 'MM / DD / YYYY'} <CalendarDays size={15} /></div>
  }
  return <div className="mt-[9px] flex min-h-[39px] items-center justify-between rounded-[7px] border border-line bg-paper px-[11px] text-xs text-[#a1aaa4]">{item.placeholder || (item.inputType === 'email' ? 'you@example.com' : t('shortAnswer'))}</div>
}

export function FormBuilderCanvas({ form, onSaved, ownerId }: FormBuilderCanvasProps) {
  const { t } = useTranslation()
  const [name, setName] = useState(form.name)
  const [description, setDescription] = useState(form.description)
  const [items, setItems] = useState<CanvasItem[]>(() =>
    form.inputs.map((input, index) => ({ ...input, id: `existing-${index}` })),
  )
  const [isDragOver, setIsDragOver] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [publishing, setPublishing] = useState(false)

  function addElement(elementId: string) {
    const element = elements.find((candidate) => candidate.id === elementId)
    if (!element) return
    setItems((current) => [...current, { ...element.input, fieldID: crypto.randomUUID(), id: `added-${crypto.randomUUID()}` }])
    setDirty(true)
    setNotice('')
    setError('')
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    addElement(event.dataTransfer.getData('application/x-formforge-element'))
    setIsDragOver(false)
  }

  function updateItem(id: string, patch: Partial<FormInput>) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item))
    setDirty(true)
    setNotice('')
    setError('')
  }

  async function handleSave() {
    if (!name.trim()) {
      setError(t('nameRequired'))
      return
    }
    if (items.some((item) => item.type !== 'Heading' && item.type !== 'Image' && !item.label?.trim())) {
      setError(t('labelRequired'))
      return
    }

    setSaving(true)
    setError('')
    setNotice('')
    try {
      const inputs: FormInput[] = items.map((item) => {
        const input: FormInput & { id?: string } = { ...item }
        delete input.id
        return input
      })
      const savedForm = await updateForm(form.formID, {
        name: name.trim(),
        description: description.trim(),
        inputs,
      }, ownerId)
      onSaved(savedForm)
      setDirty(false)
      setNotice(t('savedNotice'))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  async function handlePublish() {
    setPublishing(true)
    setError('')
    setNotice('')
    try {
      const published = await publishForm(form.formID, ownerId)
      onSaved(published)
      setNotice(t('published'))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('publishFailed'))
    } finally {
      setPublishing(false)
    }
  }

  function getShareUrl() {
    return form.shareToken ? `${window.location.origin}/f/${form.shareToken}` : ''
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(getShareUrl())
      setNotice(t('shareCopied'))
      setError('')
    } catch {
      setError(t('shareFailed'))
    }
  }

  async function handleShare() {
    const url = getShareUrl()
    if (navigator.share) {
      try {
        await navigator.share({ title: form.name, url })
        return
      } catch (reason) {
        if (reason instanceof Error && reason.name === 'AbortError') return
        setError(reason instanceof Error ? reason.message : 'Could not share the link.')
        return
      }
    }
    await handleCopyLink()
  }

  return (
    <section className="grid gap-[23px]">
      <header className="flex items-end justify-between gap-5 max-[700px]:items-start max-[700px]:flex-col max-[700px]:gap-[14px]">
        <div>
          <p className="mb-[7px] text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('formBuilder')}</p>
          <h1 className="m-0 font-heading text-[clamp(24px,3vw,32px)] tracking-[-1px] text-ink">{t('buildYourForm')}</h1>
          <p className="mt-[7px] text-sm text-muted">{t('formBuilderHint')}</p>
        </div>
        <div className="flex items-center gap-[13px] max-[700px]:w-full max-[700px]:justify-between max-[420px]:items-start max-[420px]:flex-col">
          <span className={`whitespace-nowrap text-[13px] text-muted dark:text-muted ${dirty ? 'text-[#b87949]' : ''}`} role="status">
            {saving ? t('saving') : dirty ? t('unsaved') : notice || t('saved')}
          </span>
          <button className="inline-flex min-h-[42px] items-center justify-center gap-[9px] whitespace-nowrap rounded-[9px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:border-[#b7c8c0] hover:bg-[#fbfcfb] disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-[#28332d] max-[420px]:w-full" type="button" onClick={() => void handleSave()} disabled={saving || !dirty}>
            <Save size={16} /> {t('saveForm')}
          </button>
          {form.status === 'published' ? (
            <>
              <button className="inline-flex min-h-[42px] items-center justify-center gap-[9px] whitespace-nowrap rounded-[9px] bg-green px-4 text-sm font-semibold text-white hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60 max-[420px]:w-full" type="button" onClick={() => void handleCopyLink()}>
                <Link2 size={16} /> {t('copyLink')}
              </button>
              <button className="inline-flex min-h-[42px] items-center justify-center gap-[9px] whitespace-nowrap rounded-[9px] border border-line bg-paper px-4 text-sm font-semibold text-ink hover:bg-[#fbfcfb] dark:hover:bg-[#28332d] max-[420px]:w-full" type="button" onClick={() => void handleShare()}>
                <Share2 size={16} /> {t('shareLink')}
              </button>
            </>
          ) : (
            <button className="inline-flex min-h-[42px] items-center justify-center gap-[9px] whitespace-nowrap rounded-[9px] bg-green px-4 text-sm font-semibold text-white hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60 max-[420px]:w-full" type="button" onClick={() => void handlePublish()} disabled={publishing || dirty}>
              <Share2 size={16} /> {publishing ? t('publishing') : t('publish')}
            </button>
          )}
        </div>
      </header>
      {dirty && form.status !== 'published' && <p className="mb-[15px] mt-[-13px] text-[13px] text-muted">{t('shareHint')}</p>}

      <div className="grid grid-cols-[230px_minmax(0,1fr)] items-start gap-[17px] max-[900px]:grid-cols-[205px_minmax(0,1fr)] max-[900px]:gap-3 max-[700px]:grid-cols-1">
        <aside className="sticky top-[89px] rounded-xl border border-line bg-paper px-[13px] pb-[13px] pt-[18px] dark:border-[#303b35] dark:bg-[#1c2420] max-[700px]:static max-[700px]:p-[13px]" aria-label="Form elements">
          <div className="flex items-center justify-between px-[3px]">
            <h2 className="m-0 text-base text-ink">{t('elements')}</h2>
            <span className="grid size-[23px] place-items-center rounded-[7px] bg-canvas text-[11px] text-muted">{elements.length}</span>
          </div>
          <p className="mx-[3px] mb-[14px] mt-1.5 text-xs leading-[1.5] text-muted max-[700px]:mb-2">{t('chooseField')}</p>
          <div className="grid gap-1.5 max-[700px]:flex max-[700px]:overflow-x-auto max-[700px]:py-1">
            {elements.map(({ id, name: elementName, icon: Icon }) => (
              <button
                className="flex min-h-[52px] w-full items-center gap-[9px] rounded-[9px] border border-transparent bg-transparent p-[7px] text-left text-ink transition hover:-translate-y-px hover:border-line hover:bg-canvas active:cursor-grabbing max-[700px]:w-[178px] max-[700px]:shrink-0"
                key={id}
                type="button"
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('application/x-formforge-element', id)
                  event.dataTransfer.effectAllowed = 'copy'
                }}
                onClick={() => addElement(id)}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-green-soft text-green"><Icon size={17} /></span>
                <span className="grid min-w-0 gap-[3px]"><strong className="text-xs font-semibold text-ink">{t(elementName === 'Short answer' ? 'shortAnswer' : elementName === 'Long answer' ? 'longAnswer' : elementName === 'Email' ? 'email' : elementName === 'Multiple choice' ? 'multipleChoice' : elementName === 'Checkbox' ? 'checkbox' : elementName === 'Date' ? 'date' : elementName === 'Heading' ? 'heading' : elementName === 'Image' ? 'image' : 'imageUpload')}</strong><small className="overflow-hidden text-ellipsis whitespace-nowrap text-[11px] text-muted">{t(id === 'short-answer' ? 'oneLine' : id === 'long-answer' ? 'fewSentences' : id === 'email' ? 'emailAddress' : id === 'multiple-choice' ? 'chooseOption' : id === 'checkbox' ? 'yesNo' : id === 'date' ? 'pickDate' : id === 'heading' ? 'sectionHeading' : id === 'image' ? 'addImage' : 'uploadImage')}</small></span>
                <Plus className="ml-auto shrink-0 text-[#9aa59f]" size={15} />
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-center gap-[5px] border-t border-line px-[3px] pt-2.5 text-[11px] text-muted max-[700px]:hidden"><GripVertical size={14} /> {t('dragHint')}</p>
        </aside>

        <div
          className={`min-h-[530px] min-w-0 rounded-xl border bg-[radial-gradient(rgba(111,130,119,0.18)_0.8px,transparent_0.8px)] [background-position:4px_4px] [background-size:18px_18px] p-4 transition dark:border-[#303b35] dark:bg-[#141a17] ${isDragOver ? 'border-green shadow-[0_0_0_3px_rgba(38,91,76,0.12)]' : 'border-line bg-canvas'} max-[700px]:min-h-[420px] max-[700px]:p-[10px]`}
          onDragOver={(event) => {
            event.preventDefault()
            event.dataTransfer.dropEffect = 'copy'
            setIsDragOver(true)
          }}
          onDragLeave={(event) => {
            const relatedTarget = event.relatedTarget
            if (!(relatedTarget instanceof Node) || !event.currentTarget.contains(relatedTarget)) {
              setIsDragOver(false)
            }
          }}
          onDrop={handleDrop}
        >
          <div className="mx-0.5 mb-3 flex justify-between text-[10px] font-bold tracking-[0.8px] text-muted"><span>{t('formCanvas')}</span><span className="font-medium tracking-normal">{items.length} {items.length === 1 ? t('elementSingular') : t('elementPlural')}</span></div>
          <div className="mx-auto min-h-[486px] w-full max-w-[720px] rounded-[11px] border border-line bg-paper p-[clamp(18px,3.5vw,32px)] shadow-[0_8px_26px_rgba(35,54,45,0.055)] dark:border-[#303b35] dark:bg-[#1c2420] max-[700px]:min-h-[400px]">
            <div className="border-b border-line pb-[21px]">
              <label className="sr-only" htmlFor="builder-form-name">{t('formTitle')}</label>
              <input id="builder-form-name" className="block w-full rounded-md border border-transparent bg-transparent px-[7px] py-[5px] font-heading text-[clamp(19px,2.4vw,25px)] font-bold tracking-[-0.7px] text-ink hover:border-line focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:text-[#e5ece8]" aria-label={t('formTitle')} value={name} onChange={(event) => { setName(event.target.value); setDirty(true); setNotice(''); setError('') }} maxLength={120} />
              <label className="sr-only" htmlFor="builder-form-description">{t('formDescription')}</label>
              <textarea id="builder-form-description" className="mt-1 min-h-[47px] w-full resize-y rounded-md border border-transparent bg-transparent p-[7px] text-[13px] leading-[1.55] text-muted placeholder:text-[#a7b0aa] hover:border-line focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:text-[#a1ada6]" aria-label={t('formDescription')} value={description} onChange={(event) => { setDescription(event.target.value); setDirty(true); setNotice(''); setError('') }} placeholder={t('formDescription')} maxLength={1000} rows={2} />
            </div>
            <div className="grid gap-[11px] py-[18px] pb-3">
              {items.map((item, index) => (
                <article className="min-w-0 rounded-[9px] border border-line bg-paper p-3 dark:border-[#303b35] dark:bg-[#1c2420]" key={item.id}>
                  <div className="mb-[7px] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.7px] text-muted"><GripVertical size={14} /> {item.type === 'Heading' || item.type === 'Image' ? t('sectionHeading').toUpperCase() : `${t('question').toUpperCase()} ${index + 1}`}</span>
                    <button className="grid size-[27px] place-items-center rounded-md border-0 bg-transparent text-[#9ba49e] hover:bg-[#fbefed] hover:text-[#a34f45]" type="button" aria-label={`Remove ${item.label || item.content || `element ${index + 1}`}`} onClick={() => { setItems((current) => current.filter((field) => field.id !== item.id)); setDirty(true); setNotice(''); setError('') }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                  {item.type === 'Heading' ? (
                    <input className="w-full rounded-md border border-transparent bg-transparent px-[7px] py-[5px] text-lg font-semibold text-ink hover:border-line focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)]" aria-label={t('sectionHeading')} value={item.content || ''} onChange={(event) => updateItem(item.id, { content: event.target.value })} />
                  ) : item.type === 'Image' ? (
                    <>
                      <input className="w-full rounded-md border border-transparent bg-transparent px-[7px] py-[3px] text-xs text-muted placeholder:text-[#a7b0aa] hover:border-line focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)]" aria-label={t('image')} value={item.imageUrl || ''} onChange={(event) => updateItem(item.id, { imageUrl: event.target.value })} placeholder="https://example.com/image.jpg" />
                      <input className="w-full rounded-md border border-transparent bg-transparent px-[7px] py-[3px] text-xs text-muted placeholder:text-[#a7b0aa] hover:border-line focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)]" aria-label={t('imageDescription')} value={item.altText || ''} onChange={(event) => updateItem(item.id, { altText: event.target.value })} placeholder={t('imageDescription')} />
                      {previewFor(item, t)}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5">
                        <input className="w-full rounded-md border border-transparent bg-transparent px-[7px] py-[5px] text-sm font-semibold text-ink hover:border-line focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)]" aria-label={`Question ${index + 1} label`} value={item.label || ''} onChange={(event) => updateItem(item.id, { label: event.target.value })} />
                        {item.required && <span className="text-[#c5755e]">*</span>}
                      </div>
                      <input className="w-full rounded-md border border-transparent bg-transparent px-[7px] py-[3px] text-xs text-muted placeholder:text-[#a7b0aa] hover:border-line focus:border-[#95b7a3] focus:outline-none focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)]" aria-label={`${t('question')} ${index + 1}`} value={item.helpText || ''} onChange={(event) => updateItem(item.id, { helpText: event.target.value })} placeholder={t('addHelp')} />
                      {previewFor(item, t)}
                      <label className="inline-flex items-center gap-1.5 px-[7px] pt-2 text-[11px] text-muted">
                        <input className="accent-green" type="checkbox" checked={Boolean(item.required)} onChange={(event) => updateItem(item.id, { required: event.target.checked })} />
                        {t('requiredQuestion')}
                      </label>
                    </>
                  )}
                </article>
              ))}
              {items.length === 0 && (
                <div className="grid justify-items-center px-[18px] py-[53px] text-center">
                  <span className="grid size-[38px] place-items-center rounded-[11px] bg-green-soft text-green"><Plus size={19} /></span>
                  <h3 className="mb-[5px] mt-3 text-base text-ink">{t('emptyFormTitle')}</h3>
                  <p className="max-w-[330px] text-xs leading-[1.6] text-muted">{t('emptyFormHelp')}</p>
                </div>
              )}
              {items.length > 0 && <p className="my-[2px] mb-[9px] text-center text-[11px] text-muted">{t('dropHint')}</p>}
            </div>
            {error && <p className="mx-[7px] mb-[10px] text-xs leading-6 text-[#a34f45]" role="alert">{error}</p>}
            {notice && !dirty && <p className="mx-[7px] mb-[10px] text-xs leading-6 text-[#46745c]" role="status">{notice}</p>}
            <button type="button" className="min-h-[35px] rounded-[7px] bg-green px-[14px] text-xs font-semibold text-white opacity-75" disabled>{t('submit')}</button>
          </div>
        </div>
      </div>
    </section>
  )
}
