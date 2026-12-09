import { describe, it, expect } from 'vitest';
import { generateLocalFallbackArticle, upgradeLegacyJobContent, AIArticleInput } from '../services/aiService';
import { countWords } from '../utils/jobUtils';

describe('Stage 4: Role-Aware AI Job Article Generation & Editorial Integrity', () => {
  it('generates structured 650+ word article without inventing unknown company or title facts', () => {
    const input: AIArticleInput = {
      title: 'Junior SOC Analyst (24x7 Shift)',
      company: 'Resillion Technologies India',
      category: 'Cybersecurity',
      location: 'Hyderabad',
      qualification: 'BCA / B.Sc Computer Science',
      experience: '0 - 1 Year',
      salary: '₹4,50,000 LPA'
    };

    const output = generateLocalFallbackArticle(input);

    expect(output.description).toContain('Resillion Technologies India');
    expect(output.description).toContain('Junior SOC Analyst (24x7 Shift)');
    expect(output.description).toContain('Hyderabad');

    expect(output.responsibilities.length).toBeGreaterThanOrEqual(4);
    expect(output.required_skills).toContain('SIEM (Splunk / Sentinel)');
    expect(output.eligibility[0]).toContain('BCA / B.Sc Computer Science');
    expect(output.selection_process.length).toBeGreaterThanOrEqual(3);

    const totalWords = countWords([
      output.description,
      ...output.responsibilities,
      ...output.required_skills,
      ...output.eligibility,
      ...output.selection_process
    ].join(' '));
    expect(totalWords).toBeGreaterThanOrEqual(650);
  });

  it('never outputs "based in Not Disclosed" when location or salary is omitted', () => {
    const input: AIArticleInput = {
      title: 'Trainee Software Engineer',
      company: 'Tech Mahindra',
      category: 'Freshers',
      location: 'Not Disclosed',
      salary: 'Not disclosed'
    };

    const output = generateLocalFallbackArticle(input);

    expect(output.description).not.toContain('based in Not Disclosed');
    expect(output.description).not.toContain('invented');
    expect(output.source).toBe('local-fallback');
    expect(output.description).not.toContain('₹1,00,000,000');
  });

  it('routes Service Desk & Monitoring roles to IT Support skills instead of generic Java/React boilerplate', () => {
    const input: AIArticleInput = {
      title: 'Service Desk Engineer',
      company: 'Cognizant',
      category: 'IT & Software',
      location: 'Chennai',
      qualification: 'B.E. / B.Tech / BCA'
    };

    const output = generateLocalFallbackArticle(input);
    const joinedSkills = output.required_skills.join(' ');
    expect(joinedSkills).toContain('ITIL');
    expect(joinedSkills).toContain('ServiceNow');
    expect(joinedSkills).not.toContain('React');
    expect(output.description).not.toContain('RESTful APIs and React');
  });

  it('adjusts skills and rounds specifically for government jobs without corporate jargon', () => {
    const input: AIArticleInput = {
      title: 'Scientist / Engineer SC',
      company: 'ISRO',
      category: 'Government Jobs',
      qualification: 'B.E in Computer Science (65% marks)'
    };

    const output = generateLocalFallbackArticle(input);

    // Should include government examination / screening rounds
    expect(output.selection_process[0]).toContain('Written Examination');
    expect(output.selection_process[1]).toContain('Technical Subject Interview');
  });

  it('produces valid editable arrays that can be modified by the administrator before publishing', () => {
    const input: AIArticleInput = {
      title: 'Full Stack React Trainee',
      company: 'Startup Hub',
      category: 'IT & Software'
    };

    const output = generateLocalFallbackArticle(input);

    expect(Array.isArray(output.responsibilities)).toBe(true);
    expect(Array.isArray(output.required_skills)).toBe(true);
    expect(Array.isArray(output.eligibility)).toBe(true);

    // Can be joined for textareas and edited by administrator
    const respText = output.responsibilities.join('\n');
    expect(respText.length).toBeGreaterThan(50);
  });

  it('upgrades legacy placeholder database rows dynamically into role-accurate 650+ word notices', () => {
    const legacyRow = {
      id: '123',
      slug: 'cognizant-service-desk',
      title: 'Service Desk Engineer',
      company: 'Cognizant',
      category: 'IT & Software' as const,
      location: 'Not Disclosed',
      salary: 'Not Disclosed',
      experience: '0 - 2 Years',
      qualification: 'B.E. / B.Tech',
      employment_type: 'Full-time' as const,
      apply_url: 'https://careers.cognizant.com/example',
      description: 'Exciting opening based in Not Disclosed.',
      responsibilities: ['Develop, test, and maintain software components across the application lifecycle.'],
      required_skills: [],
      eligibility: [],
      selection_process: [],
      application_deadline: '2099-12-31',
      published_at: '2026-12-09T00:00:00Z',
      created_at: '2026-12-09T00:00:00Z',
      updated_at: '2026-12-09T00:00:00Z',
      last_verified_at: '2026-12-09T00:00:00Z',
      status: 'published' as const
    };

    const upgraded = upgradeLegacyJobContent(legacyRow);
    expect(upgraded.location).toBe('Across India (Check Official Portal)');
    expect(upgraded.description).not.toContain('based in Not Disclosed');
    expect(upgraded.responsibilities.join(' ')).not.toContain('Develop, test, and maintain software components');
    expect(upgraded.required_skills.join(' ')).toContain('ITIL');
    expect(countWords(upgraded.description)).toBeGreaterThan(350);
  });
});
