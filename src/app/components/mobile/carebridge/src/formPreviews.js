// Form content for the read-only "View form" screen (FormView.jsx), in the
// same shape the live PASS assessment renderer uses: groups → sections →
// fields (see carePlanForm.js for the field types).
//
// - Customer Care and Support Plan: the real live template, transcribed
//   verbatim from PASS (carePlanForm.js). This is the reference case.
// - Personal Care / Moving and Handling: labels/headings/guidance copied
//   from the web prototype's own document (personalCareMovingHandlingData.ts).
//   Its live template wasn't available to transcribe, so its exact field
//   types are an approximation: answers as textareas, repeating tables as
//   lists, guidance as rich text.
// - Everything else: section names only (from TEMPLATES in App.jsx), with
//   an honest "not mocked" note rather than invented questions.

import { CARE_PLAN_FORM } from './carePlanForm'

const rich = (html) => ({ t: 'rich', html })
const textarea = (label) => ({ t: 'textarea', label })
const list = (label) => ({ t: 'list', label })

const PERSONAL_CARE_FORM = (first) => ({
  groups: [{
    name: null,
    sections: [
      {
        name: 'What personal care support do I require?',
        fields: [
          rich(`<p>Personal care needs assessment for ${first}</p>`),
          textarea('Washing'),
          textarea('Bathing'),
          textarea('Showering'),
          textarea('Dressing (include buttons, zips, laces and poppers)'),
          textarea('Oral care'),
          textarea('Personal grooming (include use of electrical equipment e.g. hair dryers/tongs/rollers, shavers and trimmers)'),
          textarea('Skin care'),
          textarea('Continence care'),
        ],
      },
      {
        name: 'Use of products and objects to support me',
        fields: [list('Products'), list('Risk and control measures')],
      },
      {
        name: 'How to support with moving and handling?',
        fields: [
          textarea('Body shape/size/limbs/restrictions'),
          textarea('Ability to weight bear'),
          textarea('Ability to walk'),
          textarea('Standing from lying down and the reverse'),
          textarea('Standing from sitting and the reverse'),
          textarea('Moving to the front of a chair'),
          textarea('Transferring from chair, bed, wheelchair'),
          textarea('Using steps and stairs'),
          textarea('Mobilising outside the home'),
          textarea('Use of rolling technique'),
          textarea('Moving & handling support when bathing'),
          textarea('Moving & handling support when showering'),
          textarea('Moving & handling support when washing'),
          textarea('Moving & handling support when using the toilet'),
          list('Equipment location'),
          list('Equipment safety'),
          list('Risks and control measures'),
        ],
      },
      {
        name: 'COSHH Assessment',
        fields: [
          rich('<h3>COSHH Assessment - for personal care and moving and handling items (such as deodorant)</h3>'),
          rich('<p>Only use supermarket bought products. All containers must be originals clearly displaying labels which are readable.</p>'),
          rich('<p>If you cannot see the name or instructions you are not permitted to use the product</p>'),
          list('Products'),
        ],
      },
    ],
  }],
})

// Section names only, grouped the way TEMPLATES groups them.
function outlineForm(template) {
  const groups = []
  ;(template.sections || []).forEach(s => {
    const name = s.group || null
    let g = groups.find(x => x.name === name)
    if (!g) { g = { name, sections: [] }; groups.push(g) }
    g.sections.push({ name: s.name, fields: null })
  })
  return { groups }
}

export function formFor(template, first) {
  if (template.id === 'careplan') return CARE_PLAN_FORM
  if (template.id === 'personal-care') return PERSONAL_CARE_FORM(first)
  return outlineForm(template)
}
