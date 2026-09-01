// JSDoc-only for now (no TS in the repo) — mirrors GET /api/dashboard/sessions/{session_id}.
// Update this alongside SessionDetail.jsx whenever the backend response shape changes.

/**
 * @typedef {Object} SessionConsent
 * @property {boolean} photo
 * @property {boolean} hipaa
 * @property {boolean} side_effects
 * @property {boolean} comms
 * @property {boolean} marketing
 */

/**
 * @typedef {Object} SessionSkinProfile
 * @property {string} [skin_type]
 * @property {string} [spf_usage]
 * @property {string} [skincare_routine]
 * @property {string[]} [previous_treatments]
 */

/**
 * @typedef {Object} SessionAllergiesLifestyle
 * @property {Object.<string, boolean>} [known_allergies]
 * @property {string} [other_allergies]
 * @property {string[]} [lifestyle_factors]
 */

/**
 * @typedef {Object} SessionMedicalHistory
 * @property {Object.<string, boolean>} [conditions]
 * @property {Object.<string, boolean>} [medication_flags]
 */

/**
 * @typedef {Object} Session
 * @property {string} id
 * @property {string} created_at
 * @property {string} [consult_requested_at] ISO timestamp of when the patient clicked "Book My Consultation" on Score Reveal, or null/absent if never requested. Independent of session status.
 * @property {string} [goals_text]
 * @property {string} [biggest_concern]
 * @property {SessionMedicalHistory} [medical_history]
 * @property {SessionAllergiesLifestyle} [allergies_lifestyle]
 * @property {SessionSkinProfile} [skin_profile]
 * @property {SessionConsent} [consent]
 */

/**
 * @typedef {Object} SessionPatient
 * @property {string} name
 * @property {number} [age]
 * @property {string[]} [medical_flags]
 * @property {number} [fitzpatrick] fallback when analysis.fitzpatrick_type is absent
 * @property {number} [glogau] fallback when analysis.glogau_class is absent
 * @property {string} [skin_type]
 */

/**
 * @typedef {Object} SessionConcern
 * @property {string} key
 * @property {string} label
 */

/**
 * @typedef {Object} ClinicalObservation
 * @property {string} category
 * @property {string} explanation
 * @property {string} [severity] mild|low / moderate|medium|significant / severe|high / none|minimal|good|excellent (case-insensitive).
 *   Not yet populated by the backend as of 2026-07 — do not derive this client-side from `explanation` text; request it from backend instead.
 */

/**
 * @typedef {Object} CategoryScore
 * @property {string} label short human-readable description, e.g. "Noticeable roughness and enlarged pores"
 * @property {number} score 0-100
 */

/**
 * @typedef {Object} TreatmentRecommendation
 * @property {number} rank
 * @property {string} title
 * @property {string} [category]
 * @property {string} [description]
 * @property {string|boolean} [addresses_concern] observed as a boolean flag in real sessions as of 2026-07 (SessionDetail.jsx handles both a string and a boolean)
 * @property {string} [notes]
 */

/**
 * @typedef {Object} SessionAnalysis
 * @property {number} [skin_score]
 * @property {Object.<string, any>} [cv_scores]
 * @property {number} [fitzpatrick_type]
 * @property {string} [fitzpatrick_description]
 * @property {number} [glogau_class]
 * @property {string} [glogau_description]
 * @property {string} [headline_summary]
 * @property {string[]} [strengths]
 * @property {string[]} [improvements]
 * @property {string[]} [cross_view_observations]
 * @property {Object.<string, CategoryScore>} [categories] the 5 main category scores (redness, texture, wrinkles, volume_loss, pigmentation) shown in the Overview tab, matching the intake app's ScoreRevealScreen
 * @property {ClinicalObservation[]|Object.<string, {explanation: string, severity?: string}>} [clinical] observed as BOTH an array and an object keyed by category as of 2026-07 — SessionDetail.jsx's normalizeClinical() handles both; confirm with backend which shape is canonical
 * @property {TreatmentRecommendation[]} [treatment_recommendations]
 * @property {any[]} [contraindications]
 * @property {TreatmentRecommendation[]} [homecare_recommendations] Consistently empty as of 2026-07 — confirm with backend before relying on it; SessionDetail.jsx falls back to filtering treatment_recommendations.
 * @property {TreatmentRecommendation[]} [in_clinic_recommendations] Consistently empty as of 2026-07 — confirm with backend before relying on it; SessionDetail.jsx falls back to filtering treatment_recommendations.
 * @property {string} [facemap_url] Signed URL (1h expiry) for the Gemini-generated facemap split-screen image, or null if generation failed/hasn't happened for this session. Backend signs the stored path fresh on every fetch — never cache this URL past its expiry.
 */

/**
 * @typedef {Object} SessionDetailResponse
 * @property {Session} session
 * @property {SessionPatient} patient
 * @property {any[]} photos
 * @property {SessionConcern[]} concerns
 * @property {SessionAnalysis} analysis
 */

export {};
