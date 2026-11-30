import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAdherenceStats,
  canDoctorAccessRecord,
  canScheduleMedicine,
  deterministicPrescriptionExtractor,
  deterministicSymptomProcessor,
  filterHealthHistory,
} from './careLogic';
import type {
  DoctorAccessConsent,
  ExtractedMedicine,
  HealthRecordItem,
  MedicationLog,
  MedicationSchedule,
} from '../types/healthcare';

test('calculateAdherenceStats counts only verified active schedules for today', () => {
  const schedules: MedicationSchedule[] = [
    {
      id: 's1',
      patientId: 'p1',
      medicineName: 'Paracetamol',
      confirmedStrength: '500 mg',
      confirmedInstructions: '1 tab after food',
      startDate: '2026-11-27',
      endDate: '2026-12-02',
      daysOfWeek: ['Mon', 'Tue'],
      slots: [{ slot: 'morning', time: '09:00', enabled: true }],
      remindersEnabled: true,
      verified: true,
      status: 'upcoming',
      isDemo: true,
    },
    {
      id: 's2',
      patientId: 'p1',
      medicineName: 'Unverified Med',
      confirmedStrength: 'Needs verification',
      confirmedInstructions: 'Needs verification',
      startDate: '2026-11-27',
      endDate: '2026-12-02',
      daysOfWeek: ['Mon'],
      slots: [{ slot: 'evening', time: '21:00', enabled: false }],
      remindersEnabled: false,
      verified: false,
      status: 'paused',
      isDemo: true,
    },
  ];

  const logs: MedicationLog[] = [
    { id: 'l1', scheduleId: 's1', medicineName: 'Paracetamol', date: '2026-11-30', slot: 'morning', scheduledTime: '09:00', status: 'taken', isDemo: true },
    { id: 'l2', scheduleId: 's1', medicineName: 'Paracetamol', date: '2026-11-30', slot: 'evening', scheduledTime: '21:00', status: 'upcoming', isDemo: true },
    { id: 'l3', scheduleId: 's2', medicineName: 'Unverified Med', date: '2026-11-30', slot: 'evening', scheduledTime: '21:00', status: 'upcoming', isDemo: true },
  ];

  const stats = calculateAdherenceStats(schedules, logs, '2026-11-30');
  assert.equal(stats.totalDue, 2);
  assert.equal(stats.taken, 1);
  assert.equal(stats.remaining, 1);
  assert.equal(stats.percentage, 50);
});

test('canScheduleMedicine blocks unclear or unverified medicines', () => {
  const unclearMed: ExtractedMedicine = {
    id: 'm1',
    name: 'Paracetamol',
    strength: '500 mg',
    dosage_instructions: '1 tab after food',
    frequency: 'Needs verification',
    duration: '5 days',
    simple_explanation_en: '',
    simple_explanation_hi: '',
    unclear_fields: ['frequency'],
    verifiedByUser: true,
  };
  assert.equal(canScheduleMedicine(unclearMed), false);

  const unconfirmedMed: ExtractedMedicine = {
    ...unclearMed,
    frequency: 'Twice daily',
    unclear_fields: [],
    verifiedByUser: false,
  };
  assert.equal(canScheduleMedicine(unconfirmedMed), false);

  const verifiedMed: ExtractedMedicine = {
    ...unconfirmedMed,
    verifiedByUser: true,
  };
  assert.equal(canScheduleMedicine(verifiedMed), true);
});

test('canDoctorAccessRecord enforces explicit patient consent', () => {
  const lockedConsent: DoctorAccessConsent = {
    granted: false,
    grantedAt: null,
    doctorId: 'doc-1',
    doctorName: 'Dr. Ananya Deshmukh',
    sharedSymptomReportIds: ['sym-1'],
    sharedPrescriptionIds: ['rx-1'],
    includeMedicationAdherence: true,
  };
  assert.equal(canDoctorAccessRecord(lockedConsent, 'symptom', 'sym-1'), false);
  assert.equal(canDoctorAccessRecord(lockedConsent, 'adherence'), false);

  const grantedConsent: DoctorAccessConsent = {
    ...lockedConsent,
    granted: true,
    grantedAt: '2026-11-30T07:00:00Z',
  };
  assert.equal(canDoctorAccessRecord(grantedConsent, 'symptom', 'sym-1'), true);
  assert.equal(canDoctorAccessRecord(grantedConsent, 'symptom', 'sym-999'), false);
  assert.equal(canDoctorAccessRecord(grantedConsent, 'prescription', 'rx-1'), true);
});

test('deterministicSymptomProcessor never fabricates severity when unmentioned', () => {
  const summary = deterministicSymptomProcessor(
    'Mujhe kal se bukhar hai aur sar mein dard ho raha hai.',
    'hi'
  );
  assert.equal(summary.severity, null);
  assert.ok(summary.symptoms.includes('Fever'));
  assert.ok(summary.symptoms.includes('Headache'));
  assert.match(summary.duration, /1 day/i);
  assert.ok(summary.uncertain_information.some((u) => /severity/i.test(u)));
});

test('deterministicPrescriptionExtractor marks unclear field as Needs verification', () => {
  const extracted = deterministicPrescriptionExtractor('demo.jpg');
  assert.equal(extracted.medicines.length, 2);
  assert.equal(extracted.medicines[0].frequency, 'Needs verification');
  assert.equal(extracted.medicines[0].verifiedByUser, false);
});

test('filterHealthHistory filters by search query and type', () => {
  const items: HealthRecordItem[] = [
    { id: '1', type: 'symptom', title: 'Fever & headache', subtitle: '1 day', date: '2026-11-29', sharedWithDoctor: true, refId: 's1', isDemo: true },
    { id: '2', type: 'prescription', title: 'Shubham Clinic Rx', subtitle: '2 medicines', date: '2026-11-27', sharedWithDoctor: false, refId: 'p1', isDemo: true },
  ];
  assert.equal(filterHealthHistory(items, '', 'shared').length, 1);
  assert.equal(filterHealthHistory(items, 'shubham', 'all').length, 1);
  assert.equal(filterHealthHistory(items, 'nonexistent', 'all').length, 0);
});
