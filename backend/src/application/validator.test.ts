import { validateCandidateData } from './validator';

// ─── validateName (via validateCandidateData) ────────────────────────

describe('validateCandidateData — name validation', () => {
  const base = (): any => ({
    firstName: 'María',
    lastName: 'García López',
    email: 'test@example.com',
  });

  it('accepts valid names with accents and spaces', () => {
    expect(() => validateCandidateData(base())).not.toThrow();
  });

  it('accepts names with Ñ', () => {
    const data = base();
    data.firstName = 'Ñoño';
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects empty firstName', () => {
    const data = base();
    data.firstName = '';
    expect(() => validateCandidateData(data)).toThrow('Invalid name');
  });

  it('rejects firstName shorter than 2 characters', () => {
    const data = base();
    data.firstName = 'A';
    expect(() => validateCandidateData(data)).toThrow('Invalid name');
  });

  it('rejects firstName longer than 100 characters', () => {
    const data = base();
    data.firstName = 'A'.repeat(101);
    expect(() => validateCandidateData(data)).toThrow('Invalid name');
  });

  it('rejects firstName with numbers', () => {
    const data = base();
    data.firstName = 'Maria123';
    expect(() => validateCandidateData(data)).toThrow('Invalid name');
  });

  it('rejects firstName with special characters', () => {
    const data = base();
    data.firstName = 'María!';
    expect(() => validateCandidateData(data)).toThrow('Invalid name');
  });

  it('rejects empty lastName', () => {
    const data = base();
    data.lastName = '';
    expect(() => validateCandidateData(data)).toThrow('Invalid name');
  });

  it('rejects lastName longer than 100 characters', () => {
    const data = base();
    data.lastName = 'B'.repeat(101);
    expect(() => validateCandidateData(data)).toThrow('Invalid name');
  });
});

// ─── validateEmail ──────────────────────────────────────────────────

describe('validateCandidateData — email validation', () => {
  const base = (): any => ({
    firstName: 'Juan',
    lastName: 'Pérez',
    email: 'test@example.com',
  });

  it('accepts valid email', () => {
    expect(() => validateCandidateData(base())).not.toThrow();
  });

  it('accepts email with dots and plus', () => {
    const data = base();
    data.email = 'user.name+tag@domain.co.uk';
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects email without @', () => {
    const data = base();
    data.email = 'noemail.com';
    expect(() => validateCandidateData(data)).toThrow('Invalid email');
  });

  it('rejects email without domain', () => {
    const data = base();
    data.email = 'user@';
    expect(() => validateCandidateData(data)).toThrow('Invalid email');
  });

  it('rejects email without TLD', () => {
    const data = base();
    data.email = 'user@domain';
    expect(() => validateCandidateData(data)).toThrow('Invalid email');
  });

  it('rejects email with spaces', () => {
    const data = base();
    data.email = 'user @domain.com';
    expect(() => validateCandidateData(data)).toThrow('Invalid email');
  });

  it('rejects undefined email', () => {
    const data = base();
    data.email = undefined;
    expect(() => validateCandidateData(data)).toThrow('Invalid email');
  });
});

// ─── validatePhone ──────────────────────────────────────────────────

describe('validateCandidateData — phone validation', () => {
  const base = (): any => ({
    firstName: 'Ana',
    lastName: 'López',
    email: 'ana@example.com',
  });

  it('accepts valid phone starting with 6', () => {
    const data = base();
    data.phone = '612345678';
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('accepts valid phone starting with 7', () => {
    const data = base();
    data.phone = '712345678';
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('accepts valid phone starting with 9', () => {
    const data = base();
    data.phone = '912345678';
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('allows undefined phone (optional field)', () => {
    const data = base();
    data.phone = undefined;
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('allows empty phone (optional field)', () => {
    const data = base();
    data.phone = '';
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects phone starting with other digit', () => {
    const data = base();
    data.phone = '512345678';
    expect(() => validateCandidateData(data)).toThrow('Invalid phone');
  });

  it('rejects phone with letters', () => {
    const data = base();
    data.phone = '61234abcd';
    expect(() => validateCandidateData(data)).toThrow('Invalid phone');
  });

  it('rejects phone too short', () => {
    const data = base();
    data.phone = '61234';
    expect(() => validateCandidateData(data)).toThrow('Invalid phone');
  });
});

// ─── validateAddress ─────────────────────────────────────────────────

describe('validateCandidateData — address validation', () => {
  const base = (): any => ({
    firstName: 'Carlos',
    lastName: 'Ruiz',
    email: 'carlos@example.com',
  });

  it('allows undefined address (optional field)', () => {
    expect(() => validateCandidateData(base())).not.toThrow();
  });

  it('accepts valid address', () => {
    const data = base();
    data.address = 'Calle Mayor 10, Madrid';
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects address longer than 100 characters', () => {
    const data = base();
    data.address = 'A'.repeat(101);
    expect(() => validateCandidateData(data)).toThrow('Invalid address');
  });
});

// ─── validateEducation ──────────────────────────────────────────────

describe('validateCandidateData — education validation', () => {
  const base = (): any => ({
    firstName: 'Laura',
    lastName: 'Sánchez',
    email: 'laura@example.com',
    educations: [
      {
        institution: 'UC3M',
        title: 'Computer Science',
        startDate: '2020-01-01',
        endDate: '2024-06-30',
      },
    ],
  });

  it('accepts valid education with all fields', () => {
    expect(() => validateCandidateData(base())).not.toThrow();
  });

  it('accepts education without endDate', () => {
    const data = base();
    data.educations[0].endDate = undefined;
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('allows no educations array', () => {
    const data = base();
    delete data.educations;
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects empty institution', () => {
    const data = base();
    data.educations[0].institution = '';
    expect(() => validateCandidateData(data)).toThrow('Invalid institution');
  });

  it('rejects institution longer than 100 characters', () => {
    const data = base();
    data.educations[0].institution = 'X'.repeat(101);
    expect(() => validateCandidateData(data)).toThrow('Invalid institution');
  });

  it('rejects empty title', () => {
    const data = base();
    data.educations[0].title = '';
    expect(() => validateCandidateData(data)).toThrow('Invalid title');
  });

  it('rejects invalid startDate format', () => {
    const data = base();
    data.educations[0].startDate = '01-01-2020';
    expect(() => validateCandidateData(data)).toThrow('Invalid date');
  });

  it('rejects invalid endDate format', () => {
    const data = base();
    data.educations[0].endDate = '30/06/2024';
    expect(() => validateCandidateData(data)).toThrow('Invalid end date');
  });

  it('validates multiple educations', () => {
    const data = base();
    data.educations.push({
      institution: 'UPM',
      title: 'Master AI',
      startDate: '2024-09-01',
    });
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects if second education is invalid', () => {
    const data = base();
    data.educations.push({
      institution: '',
      title: 'Invalid',
      startDate: '2024-09-01',
    });
    expect(() => validateCandidateData(data)).toThrow('Invalid institution');
  });
});

// ─── validateExperience ──────────────────────────────────────────────

describe('validateCandidateData — workExperience validation', () => {
  const base = (): any => ({
    firstName: 'Pedro',
    lastName: 'Martínez',
    email: 'pedro@example.com',
    workExperiences: [
      {
        company: 'Google',
        position: 'SWE',
        startDate: '2020-01-01',
        endDate: '2023-12-31',
        description: 'Backend development',
      },
    ],
  });

  it('accepts valid experience with all fields', () => {
    expect(() => validateCandidateData(base())).not.toThrow();
  });

  it('accepts experience without endDate and description', () => {
    const data = base();
    data.workExperiences[0].endDate = undefined;
    data.workExperiences[0].description = undefined;
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('allows no workExperiences array', () => {
    const data = base();
    delete data.workExperiences;
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects empty company', () => {
    const data = base();
    data.workExperiences[0].company = '';
    expect(() => validateCandidateData(data)).toThrow('Invalid company');
  });

  it('rejects company longer than 100 characters', () => {
    const data = base();
    data.workExperiences[0].company = 'C'.repeat(101);
    expect(() => validateCandidateData(data)).toThrow('Invalid company');
  });

  it('rejects empty position', () => {
    const data = base();
    data.workExperiences[0].position = '';
    expect(() => validateCandidateData(data)).toThrow('Invalid position');
  });

  it('rejects description longer than 200 characters', () => {
    const data = base();
    data.workExperiences[0].description = 'D'.repeat(201);
    expect(() => validateCandidateData(data)).toThrow('Invalid description');
  });

  it('rejects invalid startDate format', () => {
    const data = base();
    data.workExperiences[0].startDate = 'not-a-date';
    expect(() => validateCandidateData(data)).toThrow('Invalid date');
  });

  it('rejects invalid endDate format', () => {
    const data = base();
    data.workExperiences[0].endDate = '2020/12/31';
    expect(() => validateCandidateData(data)).toThrow('Invalid end date');
  });
});

// ─── validateCV ──────────────────────────────────────────────────────

describe('validateCandidateData — CV validation', () => {
  const base = (): any => ({
    firstName: 'Elena',
    lastName: 'Torres',
    email: 'elena@example.com',
    cv: {
      filePath: 'uploads/cv.pdf',
      fileType: 'application/pdf',
    },
  });

  it('accepts valid CV object', () => {
    expect(() => validateCandidateData(base())).not.toThrow();
  });

  it('allows no CV', () => {
    const data = base();
    delete data.cv;
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('allows empty CV object', () => {
    const data = base();
    data.cv = {};
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('rejects CV without filePath', () => {
    const data = base();
    data.cv = { fileType: 'application/pdf' };
    expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
  });

  it('rejects CV without fileType', () => {
    const data = base();
    data.cv = { filePath: 'uploads/cv.pdf' };
    expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
  });

  it('rejects CV with non-string filePath', () => {
    const data = base();
    data.cv = { filePath: 123, fileType: 'application/pdf' };
    expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
  });

  it('rejects CV with non-string fileType', () => {
    const data = base();
    data.cv = { filePath: 'uploads/cv.pdf', fileType: true };
    expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
  });

  it('rejects CV when it is not an object', () => {
    const data = base();
    data.cv = 'not-an-object';
    expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
  });
});

// ─── validateCandidateData — integration / edit mode ─────────────────

describe('validateCandidateData — edit mode (id present)', () => {
  it('skips all validations when id is present', () => {
    const data = { id: 1 };
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('skips validations even with invalid fields when id is present', () => {
    const data = {
      id: 1,
      firstName: '',
      email: 'invalid',
    };
    expect(() => validateCandidateData(data)).not.toThrow();
  });
});

describe('validateCandidateData — full candidate', () => {
  it('accepts a complete valid candidate', () => {
    const data = {
      firstName: 'Albert',
      lastName: 'Saelices',
      email: 'albert@example.com',
      phone: '656874937',
      address: 'Calle Sant Dalmir 2, Barcelona',
      educations: [
        {
          institution: 'UC3M',
          title: 'Computer Science',
          startDate: '2006-12-31',
          endDate: '2010-12-26',
        },
      ],
      workExperiences: [
        {
          company: 'Coca Cola',
          position: 'SWE',
          description: 'Backend dev',
          startDate: '2011-01-13',
          endDate: '2013-01-17',
        },
      ],
      cv: {
        filePath: 'uploads/cv.pdf',
        fileType: 'application/pdf',
      },
    };
    expect(() => validateCandidateData(data)).not.toThrow();
  });

  it('accepts minimal valid candidate (only required fields)', () => {
    const data = {
      firstName: 'Ana',
      lastName: 'García',
      email: 'ana@test.com',
    };
    expect(() => validateCandidateData(data)).not.toThrow();
  });
});
