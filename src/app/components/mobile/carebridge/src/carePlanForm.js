// Customer Care and Support Plan — the live PASS template, as rendered in
// the app's assessment web view at a phone width.
//
// Transcribed 2026-12-04 from a real customer's copy of this assessment on
// pen.passgenius.com (mobile breakpoint), template content ONLY: section
// structure, labels, help text ("Prompting questions…"), placeholders,
// rich-text blocks and option lists are verbatim, dotted print-style lines
// included. No answers were copied — every field here is blank, which is
// what a new assessment looks like while it's being recorded.
//
// The live title is "BBC SD05 (6) Customer Care and Support Plan"; the "BBC"
// (Bluebird Care) reference is dropped here, as everywhere else in this
// prototype (see TEMPLATES in App.jsx).
//
// Field types mirror the live renderer's own:
//   rich     — template-authored text block (h2/h3/p), html verbatim
//   heading  — heading field
//   text / textarea / select / date
//   radio / checkbox — with options
//   list     — repeating group; blank, so only its "Add item" button shows
//              (that's how the live web view renders an empty list at phone
//              width — no column headers)
//   image    — "Choose image" upload button

const rich = (html) => ({ t: 'rich', html })
const heading = (text) => ({ t: 'heading', text })
const text = (label, extra) => ({ t: 'text', label, ...extra })
const textarea = (label, extra) => ({ t: 'textarea', label, ...extra })
const select = (label, extra) => ({ t: 'select', label, ...extra })
const list = (label, extra) => ({ t: 'list', label, ...extra })
const radio = (label, options, extra) => ({ t: 'radio', label, options, ...extra })
const checkbox = (label, options, extra) => ({ t: 'checkbox', label, options, ...extra })
const image = (label, extra) => ({ t: 'image', label, ...extra })

const YES_NO = ['Yes', 'No']
const SUPPORT_INTRO = '<p><strong>For each area of support, record brief detail of how this is managed and what support may be required.</strong></p>\n\n<p><strong>For any of these areas where support is required please consider a risk assessment.</strong></p>\n\n<p> </p>\n\n<p></p>'

export const CARE_PLAN_FORM = {
  groups: [
    {
      name: 'Hospital passport',
      sections: [
        {
          name: 'Personal details',
          fields: [
            rich('<h2>This section and the customer file combined will make up the hospital passport. </h2>'),
            select('What language would you prefer this assessment to be carried out in?', { help: 'Please arrange for a speaker of the preferred language to complete the assessment or translator where possible.' }),
            text('Known as', { help: 'The name that the customer would like to be called by the care team' }),
            select('Preferred pronouns'),
            text('Additional details'),
            select('Which of these most accurately describes you?'),
            text('Additional details'),
            select('Sexual orientation'),
            text('Additional details'),
            list('Allergies'),
            select('Is there a DNAR/TEP (eg. RESPECT form) in place'),
            text('If yes, where can this be found'),
            select('Smoker status'),
            select('Pets'),
            text('Dietary requirements'),
            list('Next of kin and other contacts (not already listed in customer details)'),
            select('Is there a PoA or alternative decision maker in place?', { help: 'The relevant legal authority must be evidenced.' }),
            list('Professionals involved (not already listed in customer details)'),
            list('Communication needs'),
            radio('Are there any mental capacity assessments or best interest decisions in place?', YES_NO),
            list('Understanding/comprehension'),
            textarea('Additional important details'),
          ],
        },
        {
          name: 'Section 1 - Profile and background',
          fields: [
            textarea('Detail', {
              help: 'Prompting questions: ....................................................... .............................................................................................. Can you tell me about your family background? .............. ............................................................................................... Are there any cultural or religious practices important to you? .................................................................................... Could you share a bit about your childhood and upbringing? ......................................................................................... Do you have any siblings, and what are your relationships with them like? ..................................................................... Did you enjoy school? Go to university or college? ................................. ..................................................................... Can you tell me about your work history? What types of jobs did you hold, what did you most enjoy about them? ... Who are the important people in your life, such as family members, friends or significant others? .................................. Do you have a support system in place for when you need assistance? ......................................................................... Are there any specific goals or aspirations that you have for your future? ................................................................... ..... Do you have any pets................................................... ............................................................................................. ...... Is there anything else you would like to share about your personal preferences or needs that could help us provide the best care possible? (This open-ended question encourages the individual to share any additional information that may be relevant to their care, including preferences related to gender, sexual orientation, or any other protected characteristics) ......................................... ............................................................................................ ........................ What are you able to do for yourself? ...... ............................................................................................. ........................ How do you engage with others? .............. ........................................................................................... ......................... How do you feel on a typical day/a day where you are unwell? On a bad day, what are you able to do for yourself and how do you feel? .................................. .................... ................................................................. ...................................... How is your everyday affected by your conditions and how are they managed? ................. ............................................ Can you describe what you want your care expert to do/not to do?',
              placeholder: 'Use this section to provide a comprehensive personal background of the customer. Tell us about their past, what their current situation is, and where they want to be in the future.',
            }),
          ],
        },
        {
          name: 'Agreed Activities',
          fields: [
            checkbox('Agreed Activities', ['Personal Care Support', 'Mobility Support', 'Nutrition and Hydration Support', 'Social Support', 'Domestic Support', 'Medication Support', 'Financial Support']),
          ],
        },
      ],
    },
    {
      name: 'Care plan',
      sections: [
        {
          name: 'Section 2 - Personal care',
          fields: [
            textarea('Support detail', {
              help: 'Prompting questions: .......................................................... ............................................................................................. What time to do you get up in the morning?........................ ............................................................................................. What do you do after that?.................................................. ............................................................................................ Do you have any regular visitors? ...................................... ............................................................................................ Has personal hygiene support been agreed, if so, what does this involve? (e.g. washing, bathing, showering, dressing)........................................................................... ............................................................................................ .... Do you need support with your oral care?...................... .............................................................................................. .... Do you need any support with personal grooming (e.g. shaving, hair care)?........................................................ ........ Do you need support with continence? (e.g. toileting, commode, continence pads, catheter, stoma)?......................... Where can we locate required objects for support?............ .................................................................. ....................... What time do you have your meals?................................ ..................................................................................... ......... What do you like to do in the evening?.......................... ......................................................................................... ....... What time do you go to bed?',
              placeholder: 'Use this section to tell us what a ‘day in the life’ is like for the customer. This should read like a story and be person centred, capturing the customer’s preferences throughout. You should outline what the customer is able to do for themselves, and where support is required. Make sure to provide a detailed description of tasks.',
            }),
          ],
        },
        {
          name: 'Section 3 - Activities, exercise and socialising',
          fields: [
            textarea('Support detail', {
              help: 'Prompting questions: ........................................................ .......................................................................................... What activities do you enjoy participating in daily? ........... ................................................................................................. Are there any activities or hobbies you used to enjoy but stopped doing? If so, why? ................................................ ..... Do you engage in any regular exercise or physical activity? If so, what activities do you enjoy? ..................... ........... How often do you interact with others socially, either in person or virtually? ............................................... ................. What types of social activities do you enjoy participating in? (e.g. gatherings, outings, group activities) ..................... Are you involved in any community events, groups, or organisations? ................................................. ........................... Have you participated in any community events or activities in the past? If so, what did you enjoy about them? .......... Would you like support in finding or participating in community events or groups? ................. .... .................................. Do you require any assistance or accommodations to participate in activities, exercise, or socialising? .................... How can we support you in maintaining or increasing your engagement in activities and socialising?',
              placeholder: 'Use this section to outline the customer’s interests, hobbies, social activities, and support, whether this is past or present. If we provide support with these, describe this.',
            }),
          ],
        },
        {
          name: 'Section 4 - Nutrition and hydration',
          fields: [
            textarea('Support detail', {
              help: 'Prompting Questions: ......................................................... ............................................................................................ Can you describe your typical daily eating habits including mealtimes and portion sizes? ......................................... .. What are your favourite foods and drinks? ........................ ............................................................................................ Are there any foods you dislike or avoid? .......................... ............................................................................................ Do you have any dietary restrictions or special dietary needs, such as allergies, intolerances, or cultural/religious preferences? ...................................................................... ............................................................................................ Have you experienced any significant medical conditions that may impact your dietary requirements? ...................... Are you currently managing any medical conditions that require specific dietary considerations, such as diabetes, hypertension or gastrointestinal issues? ........................... ........................................................................................... How much water do you typically drink in a day? ............. ........................................................................................... ..... Do you have any difficulties with drinking enough fluids throughout the day? .......................................................... ...... Do you experience any difficulties with chewing, swallowing or digesting food? ........................................... .................... Are you able to prepare your own meals, or do you require support with meal preparation? ......................................... Do you enjoy cooking, and if so, what type of meals do you like to prepare? ........................................................... ...... Do you require any assistance or support with grocery shopping, meal planning, or meal preparation? ................. ...... Are there any specific nutrition or hydration goals you would like to work towards? ............................................... ...... How can we help you maintain a balanced diet that meets your individual needs and preferences? ............................ Where do you prefer your food to be served?',
              placeholder: 'Use this section to tell us about the customer’s preferences and requirements for nutrition and hydration. Make sure to list key allergies or dietary requirements and provide detail on any support that is required.',
            }),
          ],
        },
        {
          name: 'Section 5 - Mobility',
          fields: [
            textarea('Support detail', {
              help: 'Prompting Questions: ......................................................... ............................................................................................. Can you describe your current mobility level? .................... ............................................................................................. Are you able to walk independently? .................................. ............................................................................................. How far can you comfortably walk without assistance? ...... ............................................................................................. Are there any specific activities or tasks that you find difficult due to mobility limitations? ..................................... ........ Are you able to walk up and down stairs? .......................... ............................................................................................. Do you use any mobility aids? If so, how frequently do you use them? ........................................................................... Are your mobility aids in good condition and properly adjusted to your height and needs? .................................... ........ Do you require assistance with transferring between different surfaces, such as from bed to chair or chair to toilet? What techniques or equipment do you prefer for transfers? ............................................................................................. Have you experienced/do you experience any difficulties or discomfort relating to mobility or moving and handling tasks? ................................................................................. ............................................................................................. Are there any specific activities or movements that exacerbate your pain or discomfort? .................................. ......... Have you experienced any falls in the past, and if so, what do you think contributed to them? ....................................... Are there any factors that increase your risk of falling, such as balance issues or environmental hazards? ................. How is your mobility outside of the home? ......................... ............................................................................................. Do you use any aids or require support with this? .............. ............................................................................................. Do you require assistance from care professionals for moving and handling tasks? If so, what type of assistance do you need? ...................................................................... ............................................................................................. How can we best support in maintaining or improving your mobility and independence?',
              placeholder: 'Use this section to tell us about the customer’s mobility, what they can and cannot do for themselves, and where support may be required. Make sure to tell us what equipment is being used, and where this is to be found in the customer’s home.',
            }),
          ],
        },
        {
          name: 'Section 6 - Health and medication',
          fields: [
            rich('<h3>Please read Medical History section in the customer file in conjunction with this plan, for details of my medical diagnosis, how this affects me and any medical interventions that are currently in place. </h3>'),
            textarea('Additional information', {
              help: 'Prompting questions: Are you currently receiving any ongoing medical care, follow up appointments or specialist support with medications?',
              placeholder: 'Outline any support that is given to the customer from their care professionals that is not already included in their medical history. .',
            }),
            checkbox('Are any of the following prescribed?', ['Blood thinners', 'Controlled drugs', "PRN/'As required' medications", 'Fluctuating dose/sliding dose', 'Rescue medications', 'Insulin', 'Prescriber medication plan', 'None of the above', 'Not disclosed'], {
              help: 'If you have checked any of the boxes then this must be included in the support details and medication risk assessment.',
            }),
            checkbox('Medication support level', ['Administer', 'Prompt', 'Assist', 'Self-administer', 'Specialist administration'], {
              help: 'If you have checked more than one box, explain why in the details.',
            }),
            textarea('Detail', {
              help: 'Prompting questions: .......................................................... ............................................................................................. How consistent are you with taking your medications as prescribed? ......................................................................... ... Do you have difficulties in remembering to take your medications, or do encounter any other barriers? .............. ........ Do you require assistance or reminders to manage your medications effectively? (does the customer need assistance/prompting/administer?)',
              placeholder: 'Include any detail about support level e.g. if if the level of support with tablets is different to the support of creams.',
            }),
            textarea('What will medication support look like?', {
              help: 'Prompting questions: .......................................................... ............................................................................................. How will the customer consent? ......................................... ............................................................................................... Where is medication stored? .............................................. ................................................................................................ Have you experienced any adverse reactions or intolerances to medications in the past? ............................. ............... How can we best support you in managing your medications while respecting your preferences and autonomy? ..... How is your medication ordered and delivered? ........................................................................... .................................. What is the frequency of delivery of your medications and who orders them?',
              placeholder: 'Use this section to record details of how the medication support should look including ordering and delivery of medication.',
            }),
            list('Medication list'),
          ],
        },
        {
          name: 'Section 7 - Domestic support',
          fields: [
            textarea('Domestic support detail', {
              help: 'Prompting questions: .......................................................... ............................................................................................. Are you currently receiving any assistance with household tasks? If so, what kind of help are you getting? .................. How often do you need help with household tasks—daily, weekly, or occasionally? ..................................................... Which household tasks do you find most challenging to complete on your own (e.g., cleaning, laundry, grocery shopping)? .......................................................................... ............................................................................................ How frequently would you like support with these tasks? ... .............................................................................................. What time of day is most convenient for you to receive assistance? ......................................................................... Would you prefer to be involved in the tasks (e.g., deciding on the meals, choosing cleaning products), or would you like the care expert to take full responsibility? ... ............................................................................................... .............. Do you have any special requirements or preferences, such as eco-friendly cleaning products, or cultural practices that need to be observed?',
              placeholder: 'Use this section to detail any domestic or shopping support that is required and how this should be completed.',
            }),
          ],
        },
        {
          name: 'Section 8 - Financial support',
          fields: [
            textarea('Support detail', {
              help: 'Prompting questions: .......................................................... .............................................................................................. Do you need support with paying for shopping and groceries? If so, how do you wish us to support you with this? (e.g cash, preloaded card) ......................................... ............................................................................................. ................ Do you need support with paying bills? If so, how would you prefer this to be done? ............................................... ....... Do you need support with banking (depositing/collecting money?) ................................................................................... Do you need support in collecting a pension? .................... .............................................................................................. Is there anyone else going to be involved in managing your finances? .................................................................... Outline any arrangement agreed for safely storing the money and receipts in the customer’s home.',
              placeholder: 'Use this section to detail what support is being provided with finances and how this is managed.',
            }),
          ],
        },
        {
          name: 'Section 9 - Live in care',
          fields: [
            radio('Is Live-in support being provided?', ['Yes', 'No', 'By another provider']),
            list('Live in Care - Assignment details'),
            list('Maintenance contacts'),
            image('Include photos of the room that the carer will use'),
            image('', { help: 'In order to keep a record of the condition of the room when the care starts' }),
          ],
        },
        {
          name: 'Section 10 - Additional support',
          fields: [
            textarea('Support detail', {
              placeholder: 'Use this section to tell us about more complex elements of the customer’s care or any further important information and support that has not already been outlined in previous sections. This may include support relating to specific conditions (e.g. dementia, pressure sore care)',
            }),
          ],
        },
      ],
    },
    {
      name: 'Assessments',
      sections: [
        {
          name: 'Needs assessment',
          fields: [
            rich(SUPPORT_INTRO),
            heading('Communication Needs'),
            list('Hearing'),
            list('Sight'),
            list('Memory and decision making'),
            list('Any Challenging Behaviours'),
            list('Risk assessments'),
            heading('Personal Care and Incontinence Care'),
            list('Personal hygiene'),
            list('Personal grooming'),
            list('Oral care'),
            list('Continence care'),
            radio('Is a Waterlow assessment required?', YES_NO, { help: 'If yes then add assessment below.' }),
            list('Waterlow assessment'),
            list('Care Plan for "At Risk of Pressure Damage/Pressure Ulcer formation'),
            list('Skin integrity'),
            list('Risk assessments'),
            heading('Nutrition and Hydration'),
            list('Nutrition and hydration'),
            radio('Is a MUST tool required?', YES_NO, { help: 'If yes then add assessment below.' }),
            list('MUST tool'),
            list('Speech and swallow'),
            radio('Is an eating and drinking checklist required?', YES_NO, { help: 'If yes then add assessment below.' }),
            list('Eating and drinking checklist'),
            list('Allergies'),
            list('Risk assessments'),
            heading('Health and Medication'),
            list('Medication'),
            list('Medical conditions'),
            list('Risk assessments'),
          ],
        },
        {
          name: 'Moving and positioning assessment',
          fields: [
            rich('<p><strong>For each area of support, record brief detail of how this is managed and what support may be required.</strong></p>\n\n<p><strong>For any of these areas where support is required please consider a risk assessment.</strong></p>\n\n<p> </p>\n\n<p> </p>\n\n<p></p>'),
            list('Indoor mobility'),
            list('During personal care'),
            list('Stairs'),
            list('Risk assessments'),
            list('Bed care'),
            list('Transfers'),
            list('Risk assessments'),
            radio('Have you had a fall in the last 12 months?', YES_NO, { help: 'If yes then add the falls assessment below.' }),
            list('Falls assessment'),
            list('Outdoor mobility'),
            list('Vehicle transfers'),
            list('Risk assessments'),
            list('LOLER equipment'),
            image('Equipment'),
            image(''),
          ],
        },
        {
          name: 'Companionship/home help/financial assessment',
          fields: [
            rich('<p><strong>For each area of support, record brief detail of how this is managed and what support may be required. </strong></p>\n\n<p><strong>For any of these areas where support is required please consider a risk assessment.</strong></p>\n\n<p> </p>\n\n<p> </p>\n\n<p></p>'),
            heading('Social Support'),
            list('Social support'),
            list('Emotional support'),
            list('Day to day decision making'),
            list('Risk assessments'),
            heading('Domestic Support'),
            list('Laundry'),
            list('Light cleaning'),
            list('Make bed/Change bedding'),
            list('Risk assessments'),
            heading('Financial Support'),
            list('Shopping/Financial support'),
            list('Risk assessments'),
            heading('Other'),
            list('Other support'),
            list('Risk assessments'),
          ],
        },
        {
          name: 'Home environment assessment',
          fields: [
            rich('<p></p>'),
            list('Internal home environment checks'),
            list('External home environment checks'),
            radio('Does the customer require support from care experts to evacuate their property in an emergency?', YES_NO, { help: 'Such as fire/flood/gas leak etc. If yes then add assessment below.' }),
            list('Emergency evacuation plan'),
          ],
        },
        {
          name: 'RAG rating assessment',
          fields: [
            rich('<p>All customers must be RAG rated at initial assessment and reviewed periodically (as a minimum during 6 monthly reviews).</p>\n\n<p>Complete the following record using the information below to identify an appropriate rating for the Customer. This information is to be used during times of service disruption as part of business continuity/emergency planning.</p>'),
            rich('<p></p>'),
            radio('Customer requires support with essential tasks (such as personal care, moving and handling, medication, nutrition and hydration etc) where the customer does not have a family member or other who is able to assist them. [If the customer requires support with non-essential tasks (such as social or domestic only) and these are not time critical then you may consider this not to be high dependency.]', YES_NO),
            radio('Customer requires support with essential tasks (such as personal care, moving and handling, medication, nutrition and hydration etc) where the customer is not able to manage alone safely and the calls ARE time critical. [If the customer requires support with non-essential tasks (such as social or domestic only) and these are not time critical then you may consider this not to be high dependency.]', YES_NO),
            rich('<p></p>'),
            radio('Customer requires two staff for moving and handling and personal care tasks where a family member or other can stand as the second care worker for these tasks. [This should only be considered where the person is considered safe to support with moving and handling/personal care (ie: has been assessed or trained to do so). You may wish to consider training of family members, where appropriate, in anticipation of emergency situations where this may be required.]', YES_NO),
            radio('Customer requires support with tasks (such as personal care, moving and handling, medication, nutrition and hydration etc) where the customer is not able to manage alone safely and there is no family member or other who can support the customer in an emergency BUT the calls are not time critical.', YES_NO),
            radio('Customer with multiple support calls per day where the support tasks could be compressed into fewer overall visits (for example, if a morning call is completed and the care worker also prepares lunch for the customer to be left in the fridge for later consumption).', YES_NO),
            radio('Customer requires support with domestic tasks where the delay of these does present a health and safety risk to the customer, but the visits are not time critical.', YES_NO),
            rich('<p></p>'),
            radio('Customer requires shopping BUT a family member or other can arrange shopping in an emergency. [Consider using online shopping/delivery options where there are no family to support with this.]', YES_NO),
            radio('Customer requires support with domestic tasks BUT the delay of these does not present a health and safety risk to the customer.', YES_NO),
            radio('Customer requires social support and the delay of these does not present a risk to the customer – it may be appropriate to consider implementing welfare checks over the telephone in place of social support visits.', YES_NO),
            radio('Customer requires support with tasks (such as personal care, medication, nutrition and hydration) BUT where the customer is able to manage alone safely or where a family member or other can support the customer in an emergency.', YES_NO),
            radio('Customer requires support with prompts for tasks which can be safely carried out by telephone (for example, prompting a customer to take their medication at a set time where a telephone call would be sufficient.)', YES_NO),
            heading('Customer Overall Dependency Rating'),
            rich('<p>Select an overall rating category based on the customers’ needs and circumstances. If the customer has a variety of visits which fall into more than one category their rating should be whichever is the highest level of dependency.)</p>'),
            radio('Overall dependency rating', ['Red - High', 'Amber - Medium', 'Green - Low']),
            rich('<p>If a customer is rated overall as ‘High Dependency’ or ‘Medium Dependency’ but has some visits which fall into ‘Low Dependency’ you may still treat the ‘Low Dependency’ visits as such when implementing your business continuity plan.</p>'),
          ],
        },
      ],
    },
  ],
}
