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
    return <p className="builder-heading-preview">{item.content || t('sectionHeading')}</p>
  }
  if (item.type === 'Image') {
    return item.imageUrl
      ? <img className="builder-image-preview" src={item.imageUrl} alt={item.altText || ''} />
      : <div className="builder-input-preview">{t('addImage')}</div>
  }
  if (item.type === 'ImageUpload') {
    return <div className="builder-input-preview">{t('uploadPrompt')}</div>
  }
  if (item.type === 'Textarea') {
    return <div className="builder-input-preview builder-textarea-preview">{item.placeholder || t('longAnswer')}</div>
  }
  if (item.type === 'Select') {
    return <div className="builder-input-preview">{item.placeholder || t('chooseOption')} <span>⌄</span></div>
  }
  if (item.type === 'Checkbox') {
    return <div className="builder-checkbox-preview"><span /> {t('yes')}</div>
  }
  if (item.type === 'Date') {
    return <div className="builder-input-preview">{item.placeholder || 'MM / DD / YYYY'} <CalendarDays size={15} /></div>
  }
  return <div className="builder-input-preview">{item.placeholder || (item.inputType === 'email' ? 'you@example.com' : t('shortAnswer'))}</div>
}

export function FormBuilderCanvas({ form, onSaved }: FormBuilderCanvasProps) {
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
      })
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
      const published = await publishForm(form.formID)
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
    <section className="form-builder-page">
      <header className="builder-toolbar">
        <div>
          <p className="page-eyebrow">{t('formBuilder')}</p>
          <h1>{t('buildYourForm')}</h1>
          <p>{t('formBuilderHint')}</p>
        </div>
        <div className="builder-save-area">
          <span className={`builder-save-status${dirty ? ' is-dirty' : ''}`} role="status">
            {saving ? t('saving') : dirty ? t('unsaved') : notice || t('saved')}
          </span>
          <button className="button button-outline" type="button" onClick={() => void handleSave()} disabled={saving || !dirty}>
            <Save size={16} /> {t('saveForm')}
          </button>
          {form.status === 'published' ? (
            <>
              <button className="button button-primary" type="button" onClick={() => void handleCopyLink()}>
                <Link2 size={16} /> {t('copyLink')}
              </button>
              <button className="button button-outline" type="button" onClick={() => void handleShare()}>
                <Share2 size={16} /> {t('shareLink')}
              </button>
            </>
          ) : (
            <button className="button button-primary" type="button" onClick={() => void handlePublish()} disabled={publishing || dirty}>
              <Share2 size={16} /> {publishing ? t('publishing') : t('publish')}
            </button>
          )}
        </div>
      </header>
      {dirty && form.status !== 'published' && <p className="builder-share-hint">{t('shareHint')}</p>}

      <div className="form-builder-layout">
        <aside className="element-palette" aria-label="Form elements">
          <div className="palette-heading">
            <h2>{t('elements')}</h2>
            <span>{elements.length}</span>
          </div>
          <p className="palette-intro">{t('chooseField')}</p>
          <div className="palette-list">
            {elements.map(({ id, name: elementName, icon: Icon }) => (
              <button
                className="palette-element"
                key={id}
                type="button"
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('application/x-formforge-element', id)
                  event.dataTransfer.effectAllowed = 'copy'
                }}
                onClick={() => addElement(id)}
              >
                <span className="palette-icon"><Icon size={17} /></span>
                <span className="palette-copy"><strong>{t(elementName === 'Short answer' ? 'shortAnswer' : elementName === 'Long answer' ? 'longAnswer' : elementName === 'Email' ? 'email' : elementName === 'Multiple choice' ? 'multipleChoice' : elementName === 'Checkbox' ? 'checkbox' : elementName === 'Date' ? 'date' : elementName === 'Heading' ? 'heading' : elementName === 'Image' ? 'image' : 'imageUpload')}</strong><small>{t(id === 'short-answer' ? 'oneLine' : id === 'long-answer' ? 'fewSentences' : id === 'email' ? 'emailAddress' : id === 'multiple-choice' ? 'chooseOption' : id === 'checkbox' ? 'yesNo' : id === 'date' ? 'pickDate' : id === 'heading' ? 'sectionHeading' : id === 'image' ? 'addImage' : 'uploadImage')}</small></span>
                <Plus className="palette-add-icon" size={15} />
              </button>
            ))}
          </div>
          <p className="palette-hint"><GripVertical size={14} /> {t('dragHint')}</p>
        </aside>

        <div
          className={`canvas-workspace${isDragOver ? ' is-drag-over' : ''}`}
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
          <div className="canvas-workspace-topline"><span>{t('formCanvas')}</span><span>{items.length} {items.length === 1 ? t('elementSingular') : t('elementPlural')}</span></div>
          <div className="builder-canvas">
            <div className="builder-form-heading">
              <label className="sr-only" htmlFor="builder-form-name">{t('formTitle')}</label>
              <input id="builder-form-name" className="builder-title-input" aria-label={t('formTitle')} value={name} onChange={(event) => { setName(event.target.value); setDirty(true); setNotice(''); setError('') }} maxLength={120} />
              <label className="sr-only" htmlFor="builder-form-description">{t('formDescription')}</label>
              <textarea id="builder-form-description" className="builder-description-input" aria-label={t('formDescription')} value={description} onChange={(event) => { setDescription(event.target.value); setDirty(true); setNotice(''); setError('') }} placeholder={t('formDescription')} maxLength={1000} rows={2} />
            </div>
            <div className="builder-fields">
              {items.map((item, index) => (
                <article className="builder-field" key={item.id}>
                  <div className="builder-field-topline">
                    <span><GripVertical size={14} /> {item.type === 'Heading' || item.type === 'Image' ? t('sectionHeading').toUpperCase() : `${t('question').toUpperCase()} ${index + 1}`}</span>
                    <button className="builder-remove-button" type="button" aria-label={`Remove ${item.label || item.content || `element ${index + 1}`}`} onClick={() => { setItems((current) => current.filter((field) => field.id !== item.id)); setDirty(true); setNotice(''); setError('') }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                  {item.type === 'Heading' ? (
                    <input className="builder-item-label builder-item-heading" aria-label={t('sectionHeading')} value={item.content || ''} onChange={(event) => updateItem(item.id, { content: event.target.value })} />
                  ) : item.type === 'Image' ? (
                    <>
                      <input className="builder-help-input" aria-label={t('image')} value={item.imageUrl || ''} onChange={(event) => updateItem(item.id, { imageUrl: event.target.value })} placeholder="https://example.com/image.jpg" />
                      <input className="builder-help-input" aria-label={t('imageDescription')} value={item.altText || ''} onChange={(event) => updateItem(item.id, { altText: event.target.value })} placeholder={t('imageDescription')} />
                      {previewFor(item, t)}
                    </>
                  ) : (
                    <>
                      <div className="builder-question-label">
                        <input className="builder-item-label" aria-label={`Question ${index + 1} label`} value={item.label || ''} onChange={(event) => updateItem(item.id, { label: event.target.value })} />
                        {item.required && <span className="required-mark">*</span>}
                      </div>
                      <input className="builder-help-input" aria-label={`${t('question')} ${index + 1}`} value={item.helpText || ''} onChange={(event) => updateItem(item.id, { helpText: event.target.value })} placeholder={t('addHelp')} />
                      {previewFor(item, t)}
                      <label className="builder-required-toggle">
                        <input type="checkbox" checked={Boolean(item.required)} onChange={(event) => updateItem(item.id, { required: event.target.checked })} />
                        {t('requiredQuestion')}
                      </label>
                    </>
                  )}
                </article>
              ))}
              {items.length === 0 && (
                <div className="canvas-empty-state">
                  <span className="canvas-empty-icon"><Plus size={19} /></span>
                  <h3>{t('emptyFormTitle')}</h3>
                  <p>{t('emptyFormHelp')}</p>
                </div>
              )}
              {items.length > 0 && <p className="canvas-drop-hint">{t('dropHint')}</p>}
            </div>
            {error && <p className="builder-feedback builder-error" role="alert">{error}</p>}
            {notice && !dirty && <p className="builder-feedback builder-success" role="status">{notice}</p>}
            <button type="button" className="builder-submit-preview" disabled>{t('submit')}</button>
          </div>
        </div>
      </div>
    </section>
  )
}
