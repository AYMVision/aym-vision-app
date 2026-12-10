// src/settings/schoolVoucherMode.ts
//
// Wie Schulen ihre Lizenzen einlösen:
//
//  'individual' – Jedes Kind bekommt einen eigenen Einmal-Code (QR-Karte).
//                 Funktioniert mit dem heutigen Backend.
//  'pool'       – EIN Sammel-Code pro Klasse, der mehrfach eingelöst wird.
//                 Braucht im Backend: maxUses/usedCount + POST /voucher/validate.
//
// Sobald das Backend Sammel-Codes kann, hier auf 'pool' umstellen.
export type SchoolVoucherMode = 'individual' | 'pool';

export const SCHOOL_VOUCHER_MODE: SchoolVoucherMode = 'individual';

export const isIndividualSchoolCodes = (): boolean => SCHOOL_VOUCHER_MODE === 'individual';
