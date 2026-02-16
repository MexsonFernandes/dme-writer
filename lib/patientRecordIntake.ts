export type ClaimDocumentFileType = "patient_record" | "physician_order" | "supporting";

export interface PatientRecordIntakeType {
  key: string;
  label: string;
  bucket: ClaimDocumentFileType;
}

export const PATIENT_RECORD_INTAKE_TYPES: PatientRecordIntakeType[] = [
  { key: "face_to_face_note", label: "Face-to-Face Encounter Note", bucket: "patient_record" },
  { key: "history_and_physical", label: "History and Physical (H&P)", bucket: "patient_record" },
  { key: "progress_note", label: "Progress / Follow-up Note", bucket: "patient_record" },
  { key: "discharge_summary", label: "Discharge Summary", bucket: "patient_record" },
  { key: "physician_order", label: "Physician Order / Prescription", bucket: "physician_order" },
  { key: "certificate_of_medical_necessity", label: "Certificate of Medical Necessity (CMN)", bucket: "physician_order" },
  { key: "prior_authorization", label: "Prior Authorization", bucket: "supporting" },
  { key: "insurance_card", label: "Insurance Card", bucket: "supporting" },
  { key: "lab_results", label: "Lab Results", bucket: "supporting" },
  { key: "imaging_report", label: "Imaging Report", bucket: "supporting" },
  { key: "other_supporting", label: "Other Supporting Document", bucket: "supporting" },
];

const INTAKE_TYPE_MAP = new Map(
  PATIENT_RECORD_INTAKE_TYPES.map((item) => [item.key, item])
);

export function getPatientRecordIntakeType(key: string): PatientRecordIntakeType | null {
  return INTAKE_TYPE_MAP.get(key) || null;
}

