/**
 * SIRH - Système d'Information des Ressources Humaines
 * Database Seed File for Pan-African Organization
 * 
 * This seed creates realistic demo data for a Pan-African HR Management System
 */

import { PrismaClient, UserRole, Gender, EmployeeStatus, EmploymentCategory, ContractStatus, LeaveRequestStatus, IncidentSeverity, IncidentStatus, TrainingStatus, RecruitmentStatus, ApplicationStatus, PerformanceRating, GoalStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { addYears, addMonths, addDays, subYears, subMonths, subDays, startOfYear, endOfYear, startOfMonth, endOfMonth } from 'date-fns';

const prisma = new PrismaClient();

// Password for all demo users
const DEFAULT_PASSWORD = 'Admin123!';
const SALT_ROUNDS = 10;

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function generateEmployeeCode(index: number): string {
  return `EMP-${String(index).padStart(4, '0')}`;
}

// =============================================================================
// REFERENCE DATA - African Names
// =============================================================================

const maleFirstNames = [
  'Amadou', 'Ibrahim', 'Moussa', 'Ousmane', 'Cheikh', 'Mamadou', 'Abdoulaye', 'Modou',
  'Kofi', 'Kwame', 'Kwesi', 'Yaw', 'Kojo', 'Kwabena', 'Ernest', 'Samuel',
  'John', 'Peter', 'David', 'Michael', 'James', 'Daniel', 'Joseph', 'Andrew',
  'Jean', 'Pierre', 'Paul', 'Marc', 'Luc', 'Jacques', 'Henri', 'Louis',
  'Mohammed', 'Ahmed', 'Hassan', 'Yusuf', 'Omar', 'Ali', 'Karim', 'Rashid',
  'Babatunde', 'Olufemi', 'Adebayo', 'Chinedu', 'Emeka', 'Obinna', 'Uche', 'Nnamdi',
  'Thabo', 'Sipho', 'Bongani', 'Mandla', 'Sibusiso', 'Lerato', 'Tshepo', 'Mpho',
  'Diallo', 'Ba', 'Ndiaye', 'Gueye', 'Fall', 'Seck', 'Diop', 'Sow'
];

const femaleFirstNames = [
  'Fatou', 'Aminata', 'Mariama', 'Aissatou', 'Khady', 'Coumba', 'Adama', 'Dieynaba',
  'Ama', 'Akua', 'Adwoa', 'Akosua', 'Yaa', 'Afia', 'Ama', 'Akua',
  'Grace', 'Mary', 'Ruth', 'Sarah', 'Esther', 'Rebecca', 'Patricia', 'Elizabeth',
  'Marie', 'Jeanne', 'Claire', 'Anne', 'Julie', 'Sophie', 'Catherine', 'Isabelle',
  'Fatima', 'Zahra', 'Aisha', 'Khadija', 'Maryam', 'Hafsa', 'Naima', 'Samira',
  'Ngozi', 'Chioma', 'Obioma', 'Nneka', 'Chidinma', 'Adaeze', 'Oluchi', 'Ujunwa',
  'Precious', 'Thandi', 'Nomvula', 'Zanele', 'Nonhlanhla', 'Bongiwe', 'Nompumelelo', 'Sibongile',
  'Fatoumata', 'Kadiatou', 'Sitan', 'Tenin', 'Djeneba', 'Salimata', 'Oumou', 'Aminata'
];

const lastNames = [
  'Diallo', 'Ndiaye', 'Diop', 'Fall', 'Gueye', 'Sow', 'Ba', 'Seck', 'Niang', 'Sylla',
  'Mensah', 'Owusu', 'Annor', 'Boateng', 'Darko', 'Asante', 'Osei', 'Amponsah', 'Appiah', 'Kwarteng',
  'Kamau', 'Ochieng', 'Otieno', 'Omondi', 'Wanjiku', 'Njoroge', 'Kimani', 'Muthoni', 'Wambui', 'Ndungu',
  'Ndongo', 'Manga', 'Fon', 'Nkwi', 'Atem', 'Ngu', 'Agbor', 'Takor', 'Ebai', 'Tabe',
  'El Amrani', 'Benjelloun', 'Alaoui', 'Idrissi', 'Bennani', 'Tazi', 'Fassi', 'Chraibi', 'Berrada', 'Kettani',
  'Okonkwo', 'Okafor', 'Eze', 'Nwosu', 'Okafor', 'Chukwu', 'Nnamdi', 'Okorie', 'Nwachukwu', 'Onyeka',
  'Dlamini', 'Mokoena', 'Nkosi', 'Zulu', 'Mthembu', 'Ndlovu', 'Khumalo', 'Molefe', 'Mahlangu', 'Sithole',
  'Mbaye', 'Thiam', 'Sall', 'Kane', 'Ndao', 'Diaw', 'Faye', 'Gning', 'Sy', 'Dia',
  'Ngom', 'Cisse', 'Kebe', 'Toure', 'Coulibaly', 'Keita', 'Traore', 'Sangare', 'Diarra', 'Konate'
];

// =============================================================================
// MAIN SEED FUNCTION
// =============================================================================

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Clean existing data
  console.log('🧹 Cleaning existing data...');
  await cleanDatabase();

  // =============================================================================
  // 1. CREATE USERS
  // =============================================================================
  console.log('\n👥 Creating users...');
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, SALT_ROUNDS);

  const users = await Promise.all([
    prisma.user.create({
      data: { email: 'superadmin@sirh.org', passwordHash, name: 'Super Administrator', role: UserRole.SUPER_ADMIN }
    }),
    prisma.user.create({
      data: { email: 'hradmin@sirh.org', passwordHash, name: 'HR Administrator', role: UserRole.HR_ADMIN }
    }),
    prisma.user.create({
      data: { email: 'hrofficer@sirh.org', passwordHash, name: 'HR Officer', role: UserRole.HR_OFFICER }
    }),
    prisma.user.create({
      data: { email: 'manager@sirh.org', passwordHash, name: 'Department Manager', role: UserRole.MANAGER }
    }),
    prisma.user.create({
      data: { email: 'finance@sirh.org', passwordHash, name: 'Finance Officer', role: UserRole.FINANCE }
    }),
    prisma.user.create({
      data: { email: 'hseadmin@sirh.org', passwordHash, name: 'HSE Administrator', role: UserRole.HSE_ADMIN }
    }),
    prisma.user.create({
      data: { email: 'executive@sirh.org', passwordHash, name: 'Executive Director', role: UserRole.EXECUTIVE }
    }),
    prisma.user.create({
      data: { email: 'employee@sirh.org', passwordHash, name: 'Demo Employee', role: UserRole.EMPLOYEE }
    }),
  ]);
  console.log(`   ✅ Created ${users.length} users`);

  // =============================================================================
  // 2. CREATE COUNTRIES
  // =============================================================================
  console.log('\n🌍 Creating countries...');
  const countries = await Promise.all([
    prisma.country.create({
      data: { code: 'SN', name: 'Sénégal', region: 'West Africa' }
    }),
    prisma.country.create({
      data: { code: 'KE', name: 'Kenya', region: 'East Africa' }
    }),
    prisma.country.create({
      data: { code: 'CM', name: 'Cameroun', region: 'Central Africa' }
    }),
    prisma.country.create({
      data: { code: 'MA', name: 'Maroc', region: 'North Africa' }
    }),
    prisma.country.create({
      data: { code: 'ZA', name: 'South Africa', region: 'Southern Africa' }
    }),
    prisma.country.create({
      data: { code: 'NG', name: 'Nigeria', region: 'West Africa' }
    }),
    prisma.country.create({
      data: { code: 'CI', name: 'Côte d\'Ivoire', region: 'West Africa' }
    }),
  ]);
  console.log(`   ✅ Created ${countries.length} countries`);

  // =============================================================================
  // 3. CREATE GRADES
  // =============================================================================
  console.log('\n📊 Creating grades...');
  const grades = await Promise.all([
    prisma.grade.create({
      data: { code: 'G5', name: 'Cadre Dirigeant', level: 5, minSalary: 15000, maxSalary: 25000, description: 'Executive Management Level' }
    }),
    prisma.grade.create({
      data: { code: 'G4', name: 'Cadre Supérieur', level: 4, minSalary: 8000, maxSalary: 15000, description: 'Senior Management Level' }
    }),
    prisma.grade.create({
      data: { code: 'G3', name: 'Cadre', level: 3, minSalary: 4000, maxSalary: 8000, description: 'Management Level' }
    }),
    prisma.grade.create({
      data: { code: 'G2', name: 'Employé Qualifié', level: 2, minSalary: 2000, maxSalary: 4000, description: 'Skilled Employee Level' }
    }),
    prisma.grade.create({
      data: { code: 'G1', name: 'Employé', level: 1, minSalary: 1000, maxSalary: 2000, description: 'Employee Level' }
    }),
  ]);
  console.log(`   ✅ Created ${grades.length} grades`);

  // =============================================================================
  // 4. CREATE DIRECTORATES
  // =============================================================================
  console.log('\n🏢 Creating directorates...');
  const directorates = await Promise.all([
    prisma.directorate.create({
      data: { code: 'DG', name: 'Direction Générale', description: 'Executive leadership and strategic direction' }
    }),
    prisma.directorate.create({
      data: { code: 'DP', name: 'Direction des Programmes', description: 'Program management and implementation' }
    }),
    prisma.directorate.create({
      data: { code: 'DAF', name: 'Direction Administrative et Financière', description: 'Administrative and financial management' }
    }),
    prisma.directorate.create({
      data: { code: 'DRH', name: 'Direction des Ressources Humaines', description: 'Human resources management' }
    }),
    prisma.directorate.create({
      data: { code: 'DT', name: 'Direction Technique', description: 'Technical operations and support' }
    }),
  ]);
  console.log(`   ✅ Created ${directorates.length} directorates`);

  // =============================================================================
  // 5. CREATE SITES
  // =============================================================================
  console.log('\n📍 Creating sites...');
  const sites = await Promise.all([
    prisma.site.create({
      data: {
        code: 'DKR',
        name: 'Siège de Dakar',
        countryId: countries[0].id, // Senegal
        city: 'Dakar',
        address: 'Route de l\'Aéroport, Dakar, Sénégal',
        directorateId: directorates[0].id // DG
      }
    }),
    prisma.site.create({
      data: {
        code: 'NBO',
        name: 'Bureau de Nairobi',
        countryId: countries[1].id, // Kenya
        city: 'Nairobi',
        address: 'UN Avenue, Nairobi, Kenya',
        directorateId: directorates[1].id // DP
      }
    }),
    prisma.site.create({
      data: {
        code: 'YDE',
        name: 'Bureau de Yaoundé',
        countryId: countries[2].id, // Cameroon
        city: 'Yaoundé',
        address: 'Rue de la République, Yaoundé, Cameroun',
        directorateId: directorates[1].id // DP
      }
    }),
    prisma.site.create({
      data: {
        code: 'PTA',
        name: 'Bureau de Pretoria',
        countryId: countries[4].id, // South Africa
        city: 'Pretoria',
        address: 'Pretoria Central, South Africa',
        directorateId: directorates[4].id // DT
      }
    }),
  ]);
  console.log(`   ✅ Created ${sites.length} sites`);

  // =============================================================================
  // 6. CREATE DEPARTMENTS
  // =============================================================================
  console.log('\n📁 Creating departments...');
  const departments = await Promise.all([
    // Under Direction Générale
    prisma.department.create({
      data: { code: 'DG-GEN', name: 'Secrétariat Général', directorateId: directorates[0].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DG-COM', name: 'Communication', directorateId: directorates[0].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DG-JUR', name: 'Juridique', directorateId: directorates[0].id, siteId: sites[0].id }
    }),
    // Under Direction des Programmes
    prisma.department.create({
      data: { code: 'DP-PRG', name: 'Programmes', directorateId: directorates[1].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DP-SE', name: 'Suivi-Évaluation', directorateId: directorates[1].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DP-GEN', name: 'Genre et Développement', directorateId: directorates[1].id, siteId: sites[1].id }
    }),
    // Under Direction Administrative et Financière
    prisma.department.create({
      data: { code: 'DAF-FIN', name: 'Finance', directorateId: directorates[2].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DAF-CPT', name: 'Comptabilité', directorateId: directorates[2].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DAF-LOG', name: 'Logistique', directorateId: directorates[2].id, siteId: sites[0].id }
    }),
    // Under Direction des Ressources Humaines
    prisma.department.create({
      data: { code: 'DRH-ADM', name: 'Administration du Personnel', directorateId: directorates[3].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DRH-FOR', name: 'Formation et Développement', directorateId: directorates[3].id, siteId: sites[0].id }
    }),
    // Under Direction Technique
    prisma.department.create({
      data: { code: 'DT-IT', name: 'Informatique', directorateId: directorates[4].id, siteId: sites[0].id }
    }),
    prisma.department.create({
      data: { code: 'DT-MNT', name: 'Maintenance', directorateId: directorates[4].id, siteId: sites[0].id }
    }),
  ]);
  console.log(`   ✅ Created ${departments.length} departments`);

  // =============================================================================
  // 7. CREATE SERVICES
  // =============================================================================
  console.log('\n🔧 Creating services...');
  const services = await Promise.all([
    // Under Finance
    prisma.service.create({
      data: { code: 'FIN-TRE', name: 'Trésorerie', departmentId: departments[6].id }
    }),
    prisma.service.create({
      data: { code: 'FIN-PAY', name: 'Paie', departmentId: departments[6].id }
    }),
    // Under Informatique
    prisma.service.create({
      data: { code: 'IT-DEV', name: 'Développement', departmentId: departments[11].id }
    }),
    prisma.service.create({
      data: { code: 'IT-SUP', name: 'Support Technique', departmentId: departments[11].id }
    }),
    // Under RH
    prisma.service.create({
      data: { code: 'RH-REC', name: 'Recrutement', departmentId: departments[9].id }
    }),
    prisma.service.create({
      data: { code: 'RH-GES', name: 'Gestion des Carrières', departmentId: departments[9].id }
    }),
    // Under Programmes
    prisma.service.create({
      data: { code: 'PRG-EDU', name: 'Programme Éducation', departmentId: departments[3].id }
    }),
    prisma.service.create({
      data: { code: 'PRG-SAN', name: 'Programme Santé', departmentId: departments[3].id }
    }),
    // Under Logistique
    prisma.service.create({
      data: { code: 'LOG-ACH', name: 'Achats', departmentId: departments[8].id }
    }),
    prisma.service.create({
      data: { code: 'LOG-TRN', name: 'Transport', departmentId: departments[8].id }
    }),
    // Under Communication
    prisma.service.create({
      data: { code: 'COM-EXT', name: 'Communication Externe', departmentId: departments[1].id }
    }),
    prisma.service.create({
      data: { code: 'COM-INT', name: 'Communication Interne', departmentId: departments[1].id }
    }),
  ]);
  console.log(`   ✅ Created ${services.length} services`);

  // =============================================================================
  // 8. CREATE POSITIONS
  // =============================================================================
  console.log('\n💼 Creating positions...');
  const positions = await Promise.all([
    // Executive positions
    prisma.position.create({
      data: { code: 'POS-DG', title: 'Directeur Général', gradeId: grades[0].id, isCritical: true, description: 'Chief Executive Officer' }
    }),
    prisma.position.create({
      data: { code: 'POS-DDG', title: 'Directeur Général Adjoint', gradeId: grades[0].id, isCritical: true, description: 'Deputy Chief Executive Officer' }
    }),
    // Director positions
    prisma.position.create({
      data: { code: 'POS-DDP', title: 'Directeur des Programmes', gradeId: grades[1].id, isCritical: true }
    }),
    prisma.position.create({
      data: { code: 'POS-DDAF', title: 'Directeur Administratif et Financier', gradeId: grades[1].id, isCritical: true }
    }),
    prisma.position.create({
      data: { code: 'POS-DRH', title: 'Directeur des Ressources Humaines', gradeId: grades[1].id, isCritical: true }
    }),
    prisma.position.create({
      data: { code: 'POS-DT', title: 'Directeur Technique', gradeId: grades[1].id, isCritical: true }
    }),
    // Manager positions
    prisma.position.create({
      data: { code: 'POS-CDS', title: 'Chef de Service', gradeId: grades[2].id, isCritical: false }
    }),
    prisma.position.create({
      data: { code: 'POS-CDP', title: 'Chef de Projet', gradeId: grades[2].id, isCritical: false }
    }),
    prisma.position.create({
      data: { code: 'POS-CHRG-PRG', title: 'Chargé de Programme', gradeId: grades[2].id }
    }),
    prisma.position.create({
      data: { code: 'POS-CHRG-SE', title: 'Chargé de Suivi-Évaluation', gradeId: grades[2].id }
    }),
    // Professional positions
    prisma.position.create({
      data: { code: 'POS-COMPT', title: 'Comptable', gradeId: grades[3].id }
    }),
    prisma.position.create({
      data: { code: 'POS-TECH-IT', title: 'Technicien Informatique', gradeId: grades[3].id }
    }),
    prisma.position.create({
      data: { code: 'POS-ASSIST', title: 'Assistant Administratif', gradeId: grades[3].id }
    }),
    prisma.position.create({
      data: { code: 'POS-SECR', title: 'Secrétaire', gradeId: grades[4].id }
    }),
    prisma.position.create({
      data: { code: 'POS-AGENT', title: 'Agent Administratif', gradeId: grades[4].id }
    }),
    prisma.position.create({
      data: { code: 'POS-DRIV', title: 'Chauffeur', gradeId: grades[4].id }
    }),
    prisma.position.create({
      data: { code: 'POS-ANAL', title: 'Analyste Financier', gradeId: grades[2].id }
    }),
    prisma.position.create({
      data: { code: 'POS-COMM', title: 'Chargé de Communication', gradeId: grades[2].id }
    }),
    prisma.position.create({
      data: { code: 'POS-JUR', title: 'Juriste', gradeId: grades[2].id }
    }),
    prisma.position.create({
      data: { code: 'POS-DEV', title: 'Développeur', gradeId: grades[3].id }
    }),
  ]);
  console.log(`   ✅ Created ${positions.length} positions`);

  // =============================================================================
  // 9. CREATE CONTRACT TYPES
  // =============================================================================
  console.log('\n📝 Creating contract types...');
  const contractTypes = await Promise.all([
    prisma.contractType.create({
      data: { code: 'CDD', name: 'Contrat à Durée Déterminée', description: 'Fixed-term contract' }
    }),
    prisma.contractType.create({
      data: { code: 'CDI', name: 'Contrat à Durée Indéterminée', description: 'Permanent contract' }
    }),
    prisma.contractType.create({
      data: { code: 'CONS', name: 'Consultant', description: 'Consultancy contract' }
    }),
    prisma.contractType.create({
      data: { code: 'STG', name: 'Stage', description: 'Internship contract' }
    }),
    prisma.contractType.create({
      data: { code: 'TEMP', name: 'Temporaire', description: 'Temporary contract' }
    }),
  ]);
  console.log(`   ✅ Created ${contractTypes.length} contract types`);

  // =============================================================================
  // 10. CREATE LEAVE TYPES
  // =============================================================================
  console.log('\n🏖️ Creating leave types...');
  const leaveTypes = await Promise.all([
    prisma.leaveType.create({
      data: { code: 'ANN', name: 'Congé Annuel', maxDaysPerYear: 30, isPaid: true, carryOver: true }
    }),
    prisma.leaveType.create({
      data: { code: 'MAL', name: 'Congé Maladie', maxDaysPerYear: 90, isPaid: true, carryOver: false }
    }),
    prisma.leaveType.create({
      data: { code: 'MAT', name: 'Congé Maternité', maxDaysPerYear: 98, isPaid: true, carryOver: false }
    }),
    prisma.leaveType.create({
      data: { code: 'PAT', name: 'Congé Paternité', maxDaysPerYear: 14, isPaid: true, carryOver: false }
    }),
    prisma.leaveType.create({
      data: { code: 'PER', name: 'Permission d\'absence', maxDaysPerYear: 5, isPaid: true, carryOver: false }
    }),
    prisma.leaveType.create({
      data: { code: 'EXC', name: 'Exceptionnel', maxDaysPerYear: 3, isPaid: true, carryOver: false }
    }),
  ]);
  console.log(`   ✅ Created ${leaveTypes.length} leave types`);

  // =============================================================================
  // 11. CREATE PROJECTS
  // =============================================================================
  console.log('\n📊 Creating projects...');
  const currentYear = new Date().getFullYear();
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        code: 'PRJ-EDU',
        name: 'Projet Éducation pour Tous',
        description: 'Improving access to quality education in rural areas',
        startDate: new Date(currentYear - 2, 0, 1),
        endDate: new Date(currentYear + 1, 11, 31),
        budget: 2500000,
        currency: 'EUR'
      }
    }),
    prisma.project.create({
      data: {
        code: 'PRJ-SAN',
        name: 'Projet Santé Communautaire',
        description: 'Strengthening community health systems',
        startDate: new Date(currentYear - 1, 6, 1),
        endDate: new Date(currentYear + 2, 5, 30),
        budget: 1800000,
        currency: 'EUR'
      }
    }),
    prisma.project.create({
      data: {
        code: 'PRJ-ENV',
        name: 'Projet Environnement Durable',
        description: 'Climate change adaptation and environmental protection',
        startDate: new Date(currentYear, 0, 1),
        endDate: new Date(currentYear + 3, 11, 31),
        budget: 3200000,
        currency: 'EUR'
      }
    }),
    prisma.project.create({
      data: {
        code: 'PRJ-GEN',
        name: 'Projet Égalité de Genre',
        description: 'Promoting gender equality and women empowerment',
        startDate: new Date(currentYear - 1, 0, 1),
        endDate: new Date(currentYear + 1, 11, 31),
        budget: 1200000,
        currency: 'EUR'
      }
    }),
    prisma.project.create({
      data: {
        code: 'PRJ-JEU',
        name: 'Projet Jeunesse Active',
        description: 'Youth employment and skills development',
        startDate: new Date(currentYear, 3, 1),
        endDate: new Date(currentYear + 2, 2, 31),
        budget: 950000,
        currency: 'EUR'
      }
    }),
    prisma.project.create({
      data: {
        code: 'PRJ-AGR',
        name: 'Projet Agriculture Durable',
        description: 'Sustainable agricultural development',
        startDate: new Date(currentYear - 1, 9, 1),
        endDate: new Date(currentYear + 3, 8, 30),
        budget: 2800000,
        currency: 'EUR'
      }
    }),
  ]);
  console.log(`   ✅ Created ${projects.length} projects`);

  // =============================================================================
  // 12. CREATE LANGUAGES
  // =============================================================================
  console.log('\n🗣️ Creating languages...');
  const languages = await Promise.all([
    prisma.language.create({ data: { code: 'FR', name: 'Français' } }),
    prisma.language.create({ data: { code: 'EN', name: 'English' } }),
    prisma.language.create({ data: { code: 'PT', name: 'Português' } }),
    prisma.language.create({ data: { code: 'AR', name: 'العربية' } }),
    prisma.language.create({ data: { code: 'SW', name: 'Kiswahili' } }),
    prisma.language.create({ data: { code: 'WO', name: 'Wolof' } }),
    prisma.language.create({ data: { code: 'ZU', name: 'isiZulu' } }),
  ]);
  console.log(`   ✅ Created ${languages.length} languages`);

  // =============================================================================
  // 13. CREATE TRAINING CATEGORIES AND TRAININGS
  // =============================================================================
  console.log('\n📚 Creating training categories and trainings...');
  const trainingCategories = await Promise.all([
    prisma.trainingCategory.create({ data: { code: 'TC-TECH', name: 'Formation Technique' } }),
    prisma.trainingCategory.create({ data: { code: 'TC-LED', name: 'Leadership' } }),
    prisma.trainingCategory.create({ data: { code: 'TC-LANG', name: 'Langues' } }),
    prisma.trainingCategory.create({ data: { code: 'TC-SEC', name: 'Sécurité' } }),
    prisma.trainingCategory.create({ data: { code: 'TC-IT', name: 'Informatique' } }),
    prisma.trainingCategory.create({ data: { code: 'TC-MGT', name: 'Gestion de Projet' } }),
  ]);

  const trainings = await Promise.all([
    prisma.training.create({
      data: { code: 'TR-GCP', title: 'Gestion de Cycle de Projet', categoryId: trainingCategories[5].id, duration: 40, cost: 1500, isMandatory: true }
    }),
    prisma.training.create({
      data: { code: 'TR-LDR', title: 'Leadership et Management', categoryId: trainingCategories[1].id, duration: 24, cost: 2000, isMandatory: false }
    }),
    prisma.training.create({
      data: { code: 'TR-ENG', title: 'Business English', categoryId: trainingCategories[2].id, duration: 60, cost: 800, isMandatory: false }
    }),
    prisma.training.create({
      data: { code: 'TR-HSE', title: 'Santé et Sécurité au Travail', categoryId: trainingCategories[3].id, duration: 16, cost: 500, isMandatory: true }
    }),
    prisma.training.create({
      data: { code: 'TR-OFF', title: 'Microsoft Office Avancé', categoryId: trainingCategories[4].id, duration: 24, cost: 600, isMandatory: false }
    }),
    prisma.training.create({
      data: { code: 'TR-PRJ', title: 'Gestion de Projet Agile', categoryId: trainingCategories[5].id, duration: 32, cost: 1800, isMandatory: false }
    }),
    prisma.training.create({
      data: { code: 'TR-SEC', title: 'Sécurité Informatique', categoryId: trainingCategories[4].id, duration: 16, cost: 1200, isMandatory: true }
    }),
    prisma.training.create({
      data: { code: 'TR-COM', title: 'Communication Efficace', categoryId: trainingCategories[1].id, duration: 16, cost: 900, isMandatory: false }
    }),
    prisma.training.create({
      data: { code: 'TR-FRA', title: 'Français Professionnel', categoryId: trainingCategories[2].id, duration: 40, cost: 700, isMandatory: false }
    }),
    prisma.training.create({
      data: { code: 'TR-REP', title: 'Rédaction de Rapports', categoryId: trainingCategories[0].id, duration: 16, cost: 600, isMandatory: false }
    }),
  ]);
  console.log(`   ✅ Created ${trainingCategories.length} training categories and ${trainings.length} trainings`);

  // =============================================================================
  // 14. CREATE INCIDENT TYPES
  // =============================================================================
  console.log('\n⚠️ Creating incident types...');
  const incidentTypes = await Promise.all([
    prisma.incidentType.create({
      data: { code: 'AT', name: 'Accident de Travail', category: 'AT' }
    }),
    prisma.incidentType.create({
      data: { code: 'TR', name: 'Accident de Trajet', category: 'TRAJET' }
    }),
    prisma.incidentType.create({
      data: { code: 'MP', name: 'Maladie Professionnelle', category: 'MP' }
    }),
    prisma.incidentType.create({
      data: { code: 'INC', name: 'Incident sans Arrêt', category: 'INCIDENT' }
    }),
    prisma.incidentType.create({
      data: { code: 'PRE', name: 'Presqu\'Accident', category: 'INCIDENT' }
    }),
    prisma.incidentType.create({
      data: { code: 'FIR', name: 'Premiers Secours', category: 'INCIDENT' }
    }),
  ]);
  console.log(`   ✅ Created ${incidentTypes.length} incident types`);

  // =============================================================================
  // 15. CREATE RECRUITMENT SOURCES
  // =============================================================================
  console.log('\n🔍 Creating recruitment sources...');
  const recruitmentSources = await Promise.all([
    prisma.recruitmentSource.create({ data: { code: 'WEB', name: 'Site Web' } }),
    prisma.recruitmentSource.create({ data: { code: 'LIN', name: 'LinkedIn' } }),
    prisma.recruitmentSource.create({ data: { code: 'REF', name: 'Recommandation' } }),
    prisma.recruitmentSource.create({ data: { code: 'AGR', name: 'Agence de Recrutement' } }),
    prisma.recruitmentSource.create({ data: { code: 'UNI', name: 'Université' } }),
    prisma.recruitmentSource.create({ data: { code: 'JOBF', name: 'Job Fair' } }),
  ]);
  console.log(`   ✅ Created ${recruitmentSources.length} recruitment sources`);

  // =============================================================================
  // 16. CREATE EXIT REASONS
  // =============================================================================
  console.log('\n🚪 Creating exit reasons...');
  const exitReasons = await Promise.all([
    prisma.exitReason.create({ data: { code: 'RES', name: 'Démission', category: 'VOLUNTARY' } }),
    prisma.exitReason.create({ data: { code: 'RET', name: 'Retraite', category: 'VOLUNTARY' } }),
    prisma.exitReason.create({ data: { code: 'CON', name: 'Fin de Contrat', category: 'INVOLUNTARY' } }),
    prisma.exitReason.create({ data: { code: 'DIS', name: 'Licenciement', category: 'INVOLUNTARY' } }),
    prisma.exitReason.create({ data: { code: 'OTH', name: 'Autre', category: 'VOLUNTARY' } }),
  ]);
  console.log(`   ✅ Created ${exitReasons.length} exit reasons`);

  // =============================================================================
  // 17. CREATE EMPLOYEES (50+)
  // =============================================================================
  console.log('\n👤 Creating employees...');
  
  // Define management structure first
  const managementEmployees = [
    { firstName: 'Amadou', lastName: 'Diallo', position: 0, grade: 0, department: 0, gender: 'MALE' as Gender, isManager: true },
    { firstName: 'Fatou', lastName: 'Ndiaye', position: 1, grade: 0, department: 0, gender: 'FEMALE' as Gender, isManager: true },
    { firstName: 'Ibrahim', lastName: 'Fall', position: 2, grade: 1, department: 3, gender: 'MALE' as Gender, isManager: true },
    { firstName: 'Khady', lastName: 'Gueye', position: 3, grade: 1, department: 6, gender: 'FEMALE' as Gender, isManager: true },
    { firstName: 'Ousmane', lastName: 'Diop', position: 4, grade: 1, department: 9, gender: 'MALE' as Gender, isManager: true },
    { firstName: 'Aissatou', lastName: 'Sow', position: 5, grade: 1, department: 11, gender: 'FEMALE' as Gender, isManager: true },
  ];

  // Create detailed employee profiles
  const employeeProfiles: Array<{
    firstName: string;
    lastName: string;
    gender: Gender;
    nationality: string;
    age: number;
    positionIdx: number;
    gradeIdx: number;
    departmentIdx: number;
    serviceIdx?: number;
    siteIdx: number;
    countryIdx: number;
    hireYearsAgo: number;
    category: EmploymentCategory;
    status: EmployeeStatus;
    isInternational: boolean;
    isTechnical: boolean;
  }> = [];

  // Generate diverse employee profiles
  const nationalities = ['Sénégalaise', 'Kényane', 'Camerounaise', 'Marocaine', 'Sud-Africaine', 'Nigériane', 'Ivoirienne', 'Maliane', 'Burkinabè', 'Guinéenne'];
  
  // Age distribution: 25-35 (30%), 36-45 (40%), 46-55 (20%), 56+ (10%)
  const ageGroups = [
    { range: [25, 35], weight: 30 },
    { range: [36, 45], weight: 40 },
    { range: [46, 55], weight: 20 },
    { range: [56, 65], weight: 10 },
  ];

  // Tenure distribution: <1 year (10%), 1-3 years (25%), 3-5 years (30%), 5-10 years (25%), 10+ years (10%)
  const tenureGroups = [
    { range: [0, 1], weight: 10 },
    { range: [1, 3], weight: 25 },
    { range: [3, 5], weight: 30 },
    { range: [5, 10], weight: 25 },
    { range: [10, 20], weight: 10 },
  ];

  // Generate ~55 employees
  const totalEmployees = 55;
  let femaleCount = 0;

  for (let i = 0; i < totalEmployees; i++) {
    // Aim for ~40% women
    const isFemale = i < totalEmployees * 0.4 || (i >= managementEmployees.length && Math.random() < 0.35);
    if (isFemale) femaleCount++;

    const firstName = isFemale ? randomElement(femaleFirstNames) : randomElement(maleFirstNames);
    const lastName = randomElement(lastNames);
    const gender: Gender = isFemale ? 'FEMALE' : 'MALE';

    // Select age based on distribution
    const ageRand = Math.random() * 100;
    let ageMin = 25, ageMax = 35;
    let cumWeight = 0;
    for (const group of ageGroups) {
      cumWeight += group.weight;
      if (ageRand <= cumWeight) {
        ageMin = group.range[0];
        ageMax = group.range[1];
        break;
      }
    }
    const age = randomInt(ageMin, ageMax);

    // Select tenure based on distribution
    const tenureRand = Math.random() * 100;
    let tenureMin = 0, tenureMax = 1;
    cumWeight = 0;
    for (const group of tenureGroups) {
      cumWeight += group.weight;
      if (tenureRand <= cumWeight) {
        tenureMin = group.range[0];
        tenureMax = group.range[1];
        break;
      }
    }
    const hireYearsAgo = tenureMin === tenureMax ? tenureMin : randomInt(tenureMin, tenureMax);

    // Determine employment category and status
    let category: EmploymentCategory = EmploymentCategory.PERMANENT;
    let status: EmployeeStatus = EmployeeStatus.ACTIVE;
    
    if (hireYearsAgo < 1 && Math.random() < 0.3) {
      status = EmployeeStatus.PROBATION;
    }
    if (Math.random() < 0.05) {
      category = EmploymentCategory.CONSULTANT;
    } else if (Math.random() < 0.05) {
      category = EmploymentCategory.TEMPORARY;
    } else if (Math.random() < 0.02) {
      category = EmploymentCategory.INTERN;
    }

    // Some terminated employees
    if (Math.random() < 0.05) {
      status = EmployeeStatus.TERMINATED;
    }

    // Position and grade selection
    const positionIdx = randomInt(6, positions.length - 1); // Skip executive positions
    const gradeIdx = positionIdx >= 15 ? 4 : positionIdx >= 10 ? 3 : positionIdx >= 6 ? 2 : 1;

    // Department and site selection
    const departmentIdx = randomInt(0, departments.length - 1);
    const siteIdx = randomInt(0, sites.length - 1);
    const countryIdx = siteIdx; // Align with site

    employeeProfiles.push({
      firstName,
      lastName,
      gender,
      nationality: randomElement(nationalities),
      age,
      positionIdx,
      gradeIdx,
      departmentIdx,
      serviceIdx: Math.random() < 0.7 ? randomInt(0, services.length - 1) : undefined,
      siteIdx,
      countryIdx,
      hireYearsAgo,
      category,
      status,
      isInternational: Math.random() < 0.15,
      isTechnical: Math.random() < 0.3,
    });
  }

  // Create the employees in the database
  const createdEmployees: Awaited<ReturnType<typeof prisma.employee.create>>[] = [];
  const today = new Date();

  // First create management employees
  for (const mgmt of managementEmployees) {
    const hireDate = subYears(today, randomInt(8, 15));
    const dob = subYears(today, randomInt(45, 58));
    
    const employee = await prisma.employee.create({
      data: {
        employeeCode: generateEmployeeCode(createdEmployees.length + 1),
        firstName: mgmt.firstName,
        lastName: mgmt.lastName,
        email: `${mgmt.firstName.toLowerCase()}.${mgmt.lastName.toLowerCase()}@sirh.org`,
        gender: mgmt.gender,
        dateOfBirth: dob,
        nationality: 'Sénégalaise',
        countryId: countries[0].id,
        siteId: sites[0].id,
        directorateId: directorates[mgmt.position < 2 ? 0 : mgmt.position - 1].id,
        departmentId: departments[mgmt.department].id,
        positionId: positions[mgmt.position].id,
        gradeId: grades[mgmt.grade].id,
        hireDate,
        employmentCategory: EmploymentCategory.PERMANENT,
        status: EmployeeStatus.ACTIVE,
        isInternationalStaff: mgmt.position < 2,
        isLeadershipRole: true,
        isCriticalRole: true,
        phone: `+221 77 ${randomInt(100, 999)} ${randomInt(10, 99)} ${randomInt(10, 99)}`,
        workingLanguage: 'Français',
      }
    });
    createdEmployees.push(employee);
  }

  // Then create regular employees
  for (const profile of employeeProfiles) {
    const hireDate = subYears(today, profile.hireYearsAgo);
    const dob = subYears(today, profile.age);
    let terminationDate = undefined;
    
    if (profile.status === EmployeeStatus.TERMINATED) {
      terminationDate = subMonths(today, randomInt(1, 6));
    }

    const employee = await prisma.employee.create({
      data: {
        employeeCode: generateEmployeeCode(createdEmployees.length + 1),
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: `${profile.firstName.toLowerCase()}.${profile.lastName.toLowerCase()}${randomInt(1, 99)}@sirh.org`,
        gender: profile.gender,
        dateOfBirth: dob,
        nationality: profile.nationality,
        countryId: countries[profile.countryIdx].id,
        siteId: sites[profile.siteIdx].id,
        directorateId: departments[profile.departmentIdx].directorateId,
        departmentId: departments[profile.departmentIdx].id,
        serviceId: profile.serviceIdx !== undefined ? services[profile.serviceIdx].id : null,
        positionId: positions[profile.positionIdx].id,
        gradeId: grades[profile.gradeIdx].id,
        managerId: createdEmployees[randomInt(0, 5)].id, // Assign to management
        hireDate,
        terminationDate,
        employmentCategory: profile.category,
        status: profile.status,
        isInternationalStaff: profile.isInternational,
        isTechnicalStaff: profile.isTechnical,
        phone: `+221 77 ${randomInt(100, 999)} ${randomInt(10, 99)} ${randomInt(10, 99)}`,
        workingLanguage: Math.random() > 0.3 ? 'Français' : 'English',
      }
    });
    createdEmployees.push(employee);
  }

  console.log(`   ✅ Created ${createdEmployees.length} employees (${femaleCount} women, ${Math.round(femaleCount / createdEmployees.length * 100)}%)`);

  // =============================================================================
  // 18. LINK USERS TO EMPLOYEES
  // =============================================================================
  console.log('\n🔗 Linking users to employees...');
  // Link some users to employees
  await prisma.user.update({
    where: { id: users[0].id },
    data: { employeeId: createdEmployees[0].id } // Super Admin = DG
  });
  await prisma.user.update({
    where: { id: users[1].id },
    data: { employeeId: createdEmployees[4].id } // HR Admin = DRH
  });
  await prisma.user.update({
    where: { id: users[2].id },
    data: { employeeId: createdEmployees[10].id } // HR Officer
  });
  await prisma.user.update({
    where: { id: users[3].id },
    data: { employeeId: createdEmployees[15].id } // Manager
  });
  await prisma.user.update({
    where: { id: users[4].id },
    data: { employeeId: createdEmployees[20].id } // Finance
  });
  await prisma.user.update({
    where: { id: users[6].id },
    data: { employeeId: createdEmployees[1].id } // Executive = DDG
  });
  await prisma.user.update({
    where: { id: users[7].id },
    data: { employeeId: createdEmployees[30].id } // Employee
  });
  console.log(`   ✅ Linked users to employees`);

  // =============================================================================
  // 19. CREATE CONTRACTS
  // =============================================================================
  console.log('\n📄 Creating contracts...');
  let contractCount = 0;
  
  for (const employee of createdEmployees) {
    const hireDate = employee.hireDate;
    
    // Main contract
    const contractType = employee.employmentCategory === EmploymentCategory.CONSULTANT 
      ? contractTypes[2] 
      : employee.employmentCategory === EmploymentCategory.INTERN 
        ? contractTypes[3]
        : employee.employmentCategory === EmploymentCategory.TEMPORARY
          ? contractTypes[4]
          : Math.random() > 0.7 ? contractTypes[0] : contractTypes[1]; // CDD or CDI

    const isCdd = contractType.code === 'CDD';
    const contractEndDate = isCdd ? addYears(hireDate, 1) : null;
    
    // Determine base salary based on grade
    const grade = grades.find(g => g.id === employee.gradeId);
    const baseSalary = grade ? (grade.minSalary || 2000) + Math.random() * ((grade.maxSalary || 5000) - (grade.minSalary || 2000)) : 2500;

    await prisma.contract.create({
      data: {
        employeeId: employee.id,
        contractTypeId: contractType.id,
        startDate: hireDate,
        endDate: contractEndDate,
        status: employee.status === EmployeeStatus.TERMINATED ? ContractStatus.TERMINATED : ContractStatus.ACTIVE,
        baseSalary: Math.round(baseSalary),
        weeklyHours: 40,
        fte: 1.0,
        probationEndDate: addMonths(hireDate, 3),
        isRenewable: isCdd,
      }
    });
    contractCount++;

    // Some employees have historical contracts
    if (Math.random() < 0.2 && employee.hireDate < subYears(today, 3)) {
      const prevStartDate = subYears(hireDate, 2);
      await prisma.contract.create({
        data: {
          employeeId: employee.id,
          contractTypeId: contractTypes[0].id, // CDD
          startDate: prevStartDate,
          endDate: hireDate,
          status: ContractStatus.EXPIRED,
          baseSalary: Math.round(baseSalary * 0.85),
          weeklyHours: 40,
          fte: 1.0,
        }
      });
      contractCount++;
    }
  }
  console.log(`   ✅ Created ${contractCount} contracts`);

  // =============================================================================
  // 20. CREATE LEAVE BALANCES
  // =============================================================================
  console.log('\n🏖️ Creating leave balances...');
  const currentYearInt = today.getFullYear();
  let leaveBalanceCount = 0;

  for (const employee of createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE)) {
    // Annual leave balance
    const entitled = 30;
    const carriedOver = randomInt(0, 10);
    const used = randomInt(0, entitled);
    
    await prisma.leaveBalance.create({
      data: {
        employeeId: employee.id,
        leaveTypeId: leaveTypes[0].id, // Congé Annuel
        year: currentYearInt,
        entitled: entitled + carriedOver,
        used,
        remaining: entitled + carriedOver - used,
        carriedOver,
      }
    });
    leaveBalanceCount++;

    // Sick leave balance
    await prisma.leaveBalance.create({
      data: {
        employeeId: employee.id,
        leaveTypeId: leaveTypes[1].id, // Congé Maladie
        year: currentYearInt,
        entitled: 90,
        used: randomInt(0, 10),
        remaining: 90 - randomInt(0, 10),
        carriedOver: 0,
      }
    });
    leaveBalanceCount++;
  }
  console.log(`   ✅ Created ${leaveBalanceCount} leave balances`);

  // =============================================================================
  // 21. CREATE LEAVE REQUESTS
  // =============================================================================
  console.log('\n📝 Creating leave requests...');
  let leaveRequestCount = 0;
  const activeEmployees = createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE);

  for (let i = 0; i < 40; i++) {
    const employee = randomElement(activeEmployees);
    const leaveType = randomElement(leaveTypes);
    const startDate = randomDate(subMonths(today, 6), addMonths(today, 3));
    const days = leaveType.code === 'MAT' ? 98 : leaveType.code === 'PAT' ? 14 : randomInt(1, 15);
    const endDate = addDays(startDate, days);
    
    const statusRand = Math.random();
    let status: LeaveRequestStatus;
    let approvedBy: string | null = null;
    let approvedAt: Date | null = null;

    if (statusRand < 0.6) {
      status = LeaveRequestStatus.APPROVED;
      approvedBy = createdEmployees[0].id;
      approvedAt = addDays(startDate, -randomInt(1, 14));
    } else if (statusRand < 0.75) {
      status = LeaveRequestStatus.PENDING;
    } else if (statusRand < 0.85) {
      status = LeaveRequestStatus.REJECTED;
      approvedBy = createdEmployees[0].id;
      approvedAt = addDays(startDate, -randomInt(1, 7));
    } else {
      status = LeaveRequestStatus.CANCELLED;
    }

    await prisma.leaveRequest.create({
      data: {
        employeeId: employee.id,
        leaveTypeId: leaveType.id,
        startDate,
        endDate,
        days,
        reason: ['Vacances familiales', 'Raison personnelle', 'Santé', 'Événement familial', ''][randomInt(0, 4)],
        status,
        approvedBy,
        approvedAt,
      }
    });
    leaveRequestCount++;
  }
  console.log(`   ✅ Created ${leaveRequestCount} leave requests`);

  // =============================================================================
  // 22. CREATE ABSENCE RECORDS
  // =============================================================================
  console.log('\n📊 Creating absence records...');
  let absenceCount = 0;

  for (let i = 0; i < 30; i++) {
    const employee = randomElement(activeEmployees);
    const date = randomDate(subMonths(today, 3), today);
    
    await prisma.absenceRecord.create({
      data: {
        employeeId: employee.id,
        leaveTypeId: randomElement(leaveTypes).id,
        date,
        days: Math.random() < 0.8 ? 1 : 0.5,
        reason: 'Absence justifiée',
        isJustified: Math.random() > 0.2,
      }
    });
    absenceCount++;
  }
  console.log(`   ✅ Created ${absenceCount} absence records`);

  // =============================================================================
  // 23. CREATE SALARY RECORDS (last 12 months)
  // =============================================================================
  console.log('\n💰 Creating salary records...');
  let salaryCount = 0;

  for (const employee of createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE || e.status === EmployeeStatus.TERMINATED)) {
    const contract = await prisma.contract.findFirst({
      where: { employeeId: employee.id, status: ContractStatus.ACTIVE }
    });
    
    if (!contract) continue;

    const baseSalary = contract.baseSalary;
    
    // Create salary records for last 12 months
    for (let i = 0; i < 12; i++) {
      const recordDate = subMonths(today, i);
      const month = recordDate.getMonth() + 1;
      const year = recordDate.getFullYear();

      // Skip if before hire date
      if (recordDate < employee.hireDate) continue;

      const grossSalary = baseSalary + (Math.random() * 500 - 250); // Some variation
      const netSalary = grossSalary * 0.75; // Approximate net

      await prisma.salaryRecord.create({
        data: {
          employeeId: employee.id,
          month,
          year,
          baseSalary: Math.round(baseSalary),
          grossSalary: Math.round(grossSalary),
          netSalary: Math.round(netSalary),
          currency: 'EUR',
        }
      });
      salaryCount++;
    }
  }
  console.log(`   ✅ Created ${salaryCount} salary records`);

  // =============================================================================
  // 24. CREATE BONUSES
  // =============================================================================
  console.log('\n🎁 Creating bonuses...');
  let bonusCount = 0;

  for (let i = 0; i < 20; i++) {
    const employee = randomElement(createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE));
    
    await prisma.bonus.create({
      data: {
        employeeId: employee.id,
        type: randomElement(['Performance', 'Prime de fin d\'année', 'Prime d\'ancienneté', 'Prime exceptionnelle']),
        amount: randomInt(200, 2000),
        date: randomDate(subMonths(today, 12), today),
        reason: 'Récompense pour performance exceptionnelle',
      }
    });
    bonusCount++;
  }
  console.log(`   ✅ Created ${bonusCount} bonuses`);

  // =============================================================================
  // 25. CREATE OVERTIME RECORDS
  // =============================================================================
  console.log('\n⏱️ Creating overtime records...');
  let overtimeCount = 0;

  for (let i = 0; i < 35; i++) {
    const employee = randomElement(createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE));
    const hours = randomInt(1, 20);
    
    await prisma.overtimeRecord.create({
      data: {
        employeeId: employee.id,
        date: randomDate(subMonths(today, 3), today),
        hours,
        rate: 1.5,
        amount: hours * 50 * 1.5,
        reason: 'Travail supplémentaire sur projet',
        isApproved: Math.random() > 0.3,
        approvedBy: Math.random() > 0.3 ? createdEmployees[0].id : null,
      }
    });
    overtimeCount++;
  }
  console.log(`   ✅ Created ${overtimeCount} overtime records`);

  // =============================================================================
  // 26. CREATE PROJECT ASSIGNMENTS
  // =============================================================================
  console.log('\n📋 Creating project assignments...');
  let assignmentCount = 0;

  for (const project of projects) {
    // Assign 5-10 employees per project
    const numAssignments = randomInt(5, 10);
    const assignedEmployees = new Set<string>();

    for (let i = 0; i < numAssignments; i++) {
      let employee: typeof createdEmployees[0];
      do {
        employee = randomElement(createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE));
      } while (assignedEmployees.has(employee.id));
      
      assignedEmployees.add(employee.id);

      await prisma.employeeProjectAssignment.create({
        data: {
          employeeId: employee.id,
          projectId: project.id,
          role: randomElement(['Chef de Projet', 'Chargé de Projet', 'Expert Technique', 'Assistant', 'Coordinateur']),
          startDate: project.startDate || new Date(currentYear, 0, 1),
          allocation: randomInt(20, 100),
          isFunded: Math.random() > 0.3,
          fundingSource: randomElement(['Union Européenne', 'USAID', 'AFD', 'Banque Mondiale', 'Fonds Propres']),
        }
      });
      assignmentCount++;
    }
  }
  console.log(`   ✅ Created ${assignmentCount} project assignments`);

  // =============================================================================
  // 27. CREATE TRAINING SESSIONS AND ATTENDANCE
  // =============================================================================
  console.log('\n🎓 Creating training sessions and attendance...');
  let sessionCount = 0;
  let attendanceCount = 0;

  for (const training of trainings) {
    // Create 1-3 sessions per training
    const numSessions = randomInt(1, 3);
    
    for (let i = 0; i < numSessions; i++) {
      const startDate = randomDate(subMonths(today, 6), addMonths(today, 3));
      const session = await prisma.trainingSession.create({
        data: {
          trainingId: training.id,
          startDate,
          endDate: addDays(startDate, Math.ceil((training.duration || 16) / 8)),
          location: randomElement(['Dakar', 'Nairobi', 'Yaoundé', 'En ligne', 'Pretoria']),
          instructor: randomElement(['Dr. Martin', 'Prof. Diallo', 'Mme. Kouyaté', 'Mr. Johnson', 'Dr. Amina']),
          maxAttendees: randomInt(15, 30),
          status: startDate < today ? TrainingStatus.COMPLETED : TrainingStatus.SCHEDULED,
        }
      });
      sessionCount++;

      // Add attendees
      const numAttendees = randomInt(5, 15);
      for (let j = 0; j < numAttendees; j++) {
        const employee = randomElement(createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE));
        
        try {
          await prisma.trainingAttendance.create({
            data: {
              employeeId: employee.id,
              sessionId: session.id,
              status: session.status === TrainingStatus.COMPLETED ? 'COMPLETED' : 'REGISTERED',
              completed: session.status === TrainingStatus.COMPLETED,
            }
          });
          attendanceCount++;
        } catch {
          // Skip duplicates
        }
      }
    }
  }
  console.log(`   ✅ Created ${sessionCount} training sessions with ${attendanceCount} attendances`);

  // =============================================================================
  // 28. CREATE SAFETY INCIDENTS
  // =============================================================================
  console.log('\n⚠️ Creating safety incidents...');
  let incidentCount = 0;

  for (let i = 0; i < 15; i++) {
    const incidentType = randomElement(incidentTypes);
    const employee = Math.random() > 0.3 ? randomElement(createdEmployees) : null;
    const severity = randomElement([IncidentSeverity.LOW, IncidentSeverity.LOW, IncidentSeverity.MEDIUM, IncidentSeverity.HIGH, IncidentSeverity.CRITICAL]);
    
    await prisma.safetyIncident.create({
      data: {
        employeeId: employee?.id,
        incidentTypeId: incidentType.id,
        date: randomDate(subMonths(today, 12), today),
        location: randomElement(['Bureau Dakar', 'Bureau Nairobi', 'Terrain', 'Voyage', 'Domicile']),
        description: 'Incident signalé et documenté selon les procédures',
        severity,
        status: Math.random() > 0.3 ? IncidentStatus.CLOSED : IncidentStatus.OPEN,
        daysLost: severity === IncidentSeverity.CRITICAL ? randomInt(5, 30) : severity === IncidentSeverity.HIGH ? randomInt(1, 5) : 0,
        rootCause: Math.random() > 0.5 ? 'Cause identifiée et documentée' : null,
        correctiveAction: Math.random() > 0.5 ? 'Actions correctives mises en place' : null,
      }
    });
    incidentCount++;
  }
  console.log(`   ✅ Created ${incidentCount} safety incidents`);

  // =============================================================================
  // 29. CREATE OCCUPATIONAL HEALTH RECORDS
  // =============================================================================
  console.log('\n🏥 Creating occupational health records...');
  let healthCount = 0;

  for (const employee of createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE).slice(0, 30)) {
    await prisma.occupationalHealthRecord.create({
      data: {
        employeeId: employee.id,
        date: randomDate(subMonths(today, 12), today),
        type: randomElement(['Visite médicale annuelle', 'Visite de reprise', 'Visite pré-embauche']),
        result: randomElement(['Apte', 'Apte avec restrictions', 'Apte']),
        isFitForWork: Math.random() > 0.05,
      }
    });
    healthCount++;
  }
  console.log(`   ✅ Created ${healthCount} health records`);

  // =============================================================================
  // 30. CREATE PERFORMANCE CYCLES AND REVIEWS
  // =============================================================================
  console.log('\n📈 Creating performance cycles and reviews...');
  
  const performanceCycle = await prisma.performanceCycle.create({
    data: {
      name: `Évaluation Annuelle ${currentYearInt}`,
      year: currentYearInt,
      startDate: new Date(currentYearInt, 0, 1),
      endDate: new Date(currentYearInt, 11, 31),
      status: 'OPEN',
    }
  });

  let reviewCount = 0;
  const activeEmployeesForReview = createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE);

  for (const employee of activeEmployeesForReview) {
    const manager = createdEmployees.find(e => e.id === employee.managerId) || createdEmployees[0];
    
    const review = await prisma.performanceReview.create({
      data: {
        employeeId: employee.id,
        cycleId: performanceCycle.id,
        reviewerId: manager.id,
        reviewDate: Math.random() > 0.3 ? randomDate(new Date(currentYearInt, 10, 1), today) : null,
        selfAssessment: Math.random() > 0.5 ? 'Auto-évaluation soumise' : null,
        managerAssessment: Math.random() > 0.4 ? 'Évaluation du manager' : null,
        rating: Math.random() > 0.3 ? randomElement([PerformanceRating.EXCELLENT, PerformanceRating.GOOD, PerformanceRating.SATISFACTORY, PerformanceRating.NEEDS_IMPROVEMENT]) : null,
        strengths: Math.random() > 0.5 ? 'Points forts identifiés' : null,
        improvements: Math.random() > 0.5 ? 'Axes d\'amélioration identifiés' : null,
        status: Math.random() > 0.5 ? 'COMPLETED' : Math.random() > 0.3 ? 'IN_PROGRESS' : 'PENDING',
      }
    });
    reviewCount++;

    // Add goals for each review
    const numGoals = randomInt(2, 5);
    for (let i = 0; i < numGoals; i++) {
      await prisma.goal.create({
        data: {
          employeeId: employee.id,
          reviewId: review.id,
          title: randomElement([
            'Améliorer les compétences techniques',
            'Développer le leadership',
            'Atteindre les objectifs de projet',
            'Renforcer la collaboration',
            'Formation continue',
            'Amélioration des processus',
          ]),
          targetDate: new Date(currentYearInt, 11, 31),
          status: randomElement([GoalStatus.NOT_STARTED, GoalStatus.IN_PROGRESS, GoalStatus.COMPLETED, GoalStatus.EXCEEDED]),
          progress: randomInt(0, 100),
        }
      });
    }
  }
  console.log(`   ✅ Created 1 performance cycle with ${reviewCount} reviews`);

  // =============================================================================
  // 31. CREATE JOB OPENINGS AND CANDIDATES
  // =============================================================================
  console.log('\n🔍 Creating job openings and candidates...');
  let openingCount = 0;
  let candidateCount = 0;
  let applicationCount = 0;

  const jobOpeningsData = [
    { title: 'Chargé de Programme Éducation', positionIdx: 8 },
    { title: 'Technicien Informatique', positionIdx: 12 },
    { title: 'Comptable', positionIdx: 11 },
    { title: 'Assistant Administratif', positionIdx: 13 },
    { title: 'Chargé de Communication', positionIdx: 17 },
  ];

  for (const openingData of jobOpeningsData) {
    const jobOpening = await prisma.jobOpening.create({
      data: {
        positionId: positions[openingData.positionIdx].id,
        title: openingData.title,
        description: `Description du poste de ${openingData.title}`,
        requirements: 'Expérience requise, formation adaptée',
        location: randomElement(['Dakar', 'Nairobi', 'Yaoundé', 'Pretoria']),
        salaryRange: 'Selon expérience et grille salariale',
        openDate: subMonths(today, randomInt(1, 6)),
        closeDate: Math.random() > 0.5 ? addMonths(today, randomInt(1, 3)) : null,
        status: Math.random() > 0.3 ? RecruitmentStatus.OPEN : RecruitmentStatus.CLOSED,
      }
    });
    openingCount++;

    // Create candidates and applications for each opening
    const numCandidates = randomInt(3, 8);
    for (let i = 0; i < numCandidates; i++) {
      const isFemale = Math.random() < 0.4;
      const uniqueId = `${openingCount}-${i}-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      const candidate = await prisma.candidate.create({
        data: {
          firstName: isFemale ? randomElement(femaleFirstNames) : randomElement(maleFirstNames),
          lastName: randomElement(lastNames),
          email: `candidate.${uniqueId}@example.com`,
          phone: `+221 77 ${randomInt(100, 999)} ${randomInt(10, 99)} ${randomInt(10, 99)}`,
          source: randomElement(['LinkedIn', 'Site Web', 'Recommandation', 'Job Fair']),
        }
      });
      candidateCount++;

      await prisma.application.create({
        data: {
          candidateId: candidate.id,
          jobOpeningId: jobOpening.id,
          sourceId: randomElement(recruitmentSources).id,
          status: randomElement([
            ApplicationStatus.APPLIED,
            ApplicationStatus.SCREENING,
            ApplicationStatus.INTERVIEW,
            ApplicationStatus.REJECTED,
            ApplicationStatus.HIRED,
          ]),
          appliedAt: randomDate(jobOpening.openDate, today),
        }
      });
      applicationCount++;
    }
  }
  console.log(`   ✅ Created ${openingCount} job openings, ${candidateCount} candidates, ${applicationCount} applications`);

  // =============================================================================
  // 32. CREATE EMPLOYEE LANGUAGES
  // =============================================================================
  console.log('\n🗣️ Creating employee languages...');
  let langCount = 0;

  for (const employee of createdEmployees) {
    // Each employee speaks 1-3 languages
    const numLanguages = randomInt(1, 3);
    const usedLanguages = new Set<string>();

    for (let i = 0; i < numLanguages; i++) {
      let language: typeof languages[0];
      do {
        language = randomElement(languages);
      } while (usedLanguages.has(language.id));
      
      usedLanguages.add(language.id);

      await prisma.employeeLanguage.create({
        data: {
          employeeId: employee.id,
          languageId: language.id,
          proficiency: i === 0 ? 'NATIVE' : randomElement(['FLUENT', 'INTERMEDIATE', 'BASIC']),
        }
      });
      langCount++;
    }
  }
  console.log(`   ✅ Created ${langCount} employee language records`);

  // =============================================================================
  // 33. CREATE PROMOTION RECORDS
  // =============================================================================
  console.log('\n⬆️ Creating promotion records...');
  let promoCount = 0;

  for (let i = 0; i < 15; i++) {
    const employee = randomElement(createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE && e.hireDate < subYears(today, 2)));
    const oldSalary = randomInt(2000, 8000);
    
    await prisma.promotionRecord.create({
      data: {
        employeeId: employee.id,
        previousGradeId: grades[randomInt(1, 4)].id,
        newGradeId: grades[randomInt(0, 3)].id,
        previousSalary: oldSalary,
        newSalary: oldSalary * 1.15,
        effectiveDate: randomDate(employee.hireDate, today),
        reason: randomElement(['Promotion méritée', 'Évolution de carrière', 'Changement de responsabilités']),
        approvedBy: createdEmployees[0].id,
      }
    });
    promoCount++;
  }
  console.log(`   ✅ Created ${promoCount} promotion records`);

  // =============================================================================
  // 34. CREATE MOBILITY RECORDS
  // =============================================================================
  console.log('\n🔄 Creating mobility records...');
  let mobilityCount = 0;

  for (let i = 0; i < 10; i++) {
    const employee = randomElement(createdEmployees.filter(e => e.status === EmployeeStatus.ACTIVE && e.hireDate < subYears(today, 1)));
    
    await prisma.mobilityRecord.create({
      data: {
        employeeId: employee.id,
        type: randomElement(['TRANSFER', 'PROMOTION', 'LATERAL']),
        previousSiteId: randomElement(sites).id,
        newSiteId: randomElement(sites).id,
        previousDepartmentId: randomElement(departments).id,
        newDepartmentId: randomElement(departments).id,
        effectiveDate: randomDate(employee.hireDate, today),
        reason: 'Mobilité interne',
      }
    });
    mobilityCount++;
  }
  console.log(`   ✅ Created ${mobilityCount} mobility records`);

  // =============================================================================
  // 35. CREATE TRAINING BUDGET
  // =============================================================================
  console.log('\n💼 Creating training budget...');
  await prisma.trainingBudget.create({
    data: {
      year: currentYearInt,
      amount: 150000,
      spent: 85000,
    }
  });
  console.log(`   ✅ Created training budget`);

  // =============================================================================
  // 36. CREATE ALERTS
  // =============================================================================
  console.log('\n🔔 Creating alerts...');
  const alerts = await Promise.all([
    prisma.alert.create({
      data: {
        type: 'CONTRACT_EXPIRY',
        title: 'Contrat arrivant à échéance',
        message: 'Le contrat de Amadou Diallo expire dans 30 jours',
        severity: 'WARNING',
        entityType: 'CONTRACT',
        entityId: 'demo',
      }
    }),
    prisma.alert.create({
      data: {
        type: 'PROBATION_END',
        title: 'Fin de période d\'essai',
        message: 'La période d\'essai de Fatou Ndiaye se termine dans 15 jours',
        severity: 'INFO',
        entityType: 'EMPLOYEE',
        entityId: 'demo',
      }
    }),
    prisma.alert.create({
      data: {
        type: 'CERTIFICATION_EXPIRY',
        title: 'Certification expirée',
        message: 'La certification HSE de Ibrahim Fall a expiré',
        severity: 'ERROR',
        entityType: 'TRAINING',
        entityId: 'demo',
      }
    }),
    prisma.alert.create({
      data: {
        type: 'LEAVE_BALANCE',
        title: 'Solde de congés élevé',
        message: 'Ousmane Diop a un solde de congés supérieur à 45 jours',
        severity: 'WARNING',
        entityType: 'LEAVE_BALANCE',
        entityId: 'demo',
      }
    }),
    prisma.alert.create({
      data: {
        type: 'MEDICAL_VISIT',
        title: 'Visite médicale due',
        message: 'La visite médicale annuelle de Khady Gueye est due',
        severity: 'INFO',
        entityType: 'HEALTH_RECORD',
        entityId: 'demo',
      }
    }),
    prisma.alert.create({
      data: {
        type: 'BIRTHDAY',
        title: 'Anniversaire',
        message: 'C\'est l\'anniversaire de Aissatou Sow aujourd\'hui!',
        severity: 'INFO',
      }
    }),
  ]);
  console.log(`   ✅ Created ${alerts.length} alerts`);

  // =============================================================================
  // 37. CREATE SETTINGS
  // =============================================================================
  console.log('\n⚙️ Creating settings...');
  const settings = await Promise.all([
    prisma.setting.create({
      data: { key: 'ORGANIZATION_NAME', value: 'Organisation Panafricaine de Développement', description: 'Nom de l\'organisation' }
    }),
    prisma.setting.create({
      data: { key: 'WORKING_HOURS_PER_WEEK', value: '40', description: 'Heures de travail par semaine' }
    }),
    prisma.setting.create({
      data: { key: 'ANNUAL_LEAVE_DAYS', value: '30', description: 'Jours de congé annuel' }
    }),
    prisma.setting.create({
      data: { key: 'PROBATION_MONTHS', value: '3', description: 'Durée de la période d\'essai en mois' }
    }),
    prisma.setting.create({
      data: { key: 'NOTICE_PERIOD_DAYS', value: '30', description: 'Préavis de départ en jours' }
    }),
    prisma.setting.create({
      data: { key: 'CURRENCY', value: 'EUR', description: 'Devise principale' }
    }),
    prisma.setting.create({
      data: { key: 'TIMEZONE', value: 'Africa/Dakar', description: 'Fuseau horaire principal' }
    }),
    prisma.setting.create({
      data: { key: 'LEAVE_CARRY_OVER_MAX', value: '15', description: 'Maximum de jours reportables' }
    }),
  ]);
  console.log(`   ✅ Created ${settings.length} settings`);

  // =============================================================================
  // 38. CREATE AUDIT LOGS
  // =============================================================================
  console.log('\n📝 Creating audit logs...');
  let auditCount = 0;

  const auditActions = [
    { action: 'CREATE', entity: 'EMPLOYEE' },
    { action: 'UPDATE', entity: 'EMPLOYEE' },
    { action: 'CREATE', entity: 'CONTRACT' },
    { action: 'UPDATE', entity: 'LEAVE_REQUEST' },
    { action: 'LOGIN', entity: 'SESSION' },
  ];

  for (let i = 0; i < 50; i++) {
    const auditAction = randomElement(auditActions);
    const user = randomElement(users);
    const employee = randomElement(createdEmployees);

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: auditAction.action,
        entityType: auditAction.entity,
        entityId: `demo-${i}`,
        employeeId: Math.random() > 0.5 ? employee.id : null,
        ipAddress: `192.168.1.${randomInt(1, 255)}`,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        createdAt: randomDate(subMonths(today, 3), today),
      }
    });
    auditCount++;
  }
  console.log(`   ✅ Created ${auditCount} audit logs`);

  // =============================================================================
  // SUMMARY
  // =============================================================================
  console.log('\n' + '='.repeat(60));
  console.log('🎉 Database seed completed successfully!');
  console.log('='.repeat(60));
  console.log('\n📊 Summary:');
  console.log(`   • ${users.length} users (password: ${DEFAULT_PASSWORD})`);
  console.log(`   • ${countries.length} countries`);
  console.log(`   • ${grades.length} grades`);
  console.log(`   • ${directorates.length} directorates`);
  console.log(`   • ${sites.length} sites`);
  console.log(`   • ${departments.length} departments`);
  console.log(`   • ${services.length} services`);
  console.log(`   • ${positions.length} positions`);
  console.log(`   • ${projects.length} projects`);
  console.log(`   • ${createdEmployees.length} employees`);
  console.log(`   • ${contractCount} contracts`);
  console.log(`   • ${leaveTypes.length} leave types`);
  console.log(`   • ${leaveBalanceCount} leave balances`);
  console.log(`   • ${leaveRequestCount} leave requests`);
  console.log(`   • ${salaryCount} salary records`);
  console.log(`   • ${trainingCategories.length} training categories`);
  console.log(`   • ${trainings.length} trainings`);
  console.log(`   • ${sessionCount} training sessions`);
  console.log(`   • ${incidentTypes.length} incident types`);
  console.log(`   • ${incidentCount} safety incidents`);
  console.log(`   • ${openingCount} job openings`);
  console.log(`   • ${candidateCount} candidates`);
  console.log(`   • ${languages.length} languages`);
  console.log(`   • ${alerts.length} alerts`);
  console.log('\n' + '='.repeat(60));
}

async function cleanDatabase() {
  // Delete in correct order to handle foreign key constraints
  const tables = [
    'auditLog',
    'goal',
    'performanceReview',
    'performanceCycle',
    'trainingAttendance',
    'trainingSession',
    'training',
    'trainingCategory',
    'safetyIncident',
    'occupationalHealthRecord',
    'salaryRecord',
    'bonus',
    'overtimeRecord',
    'absenceRecord',
    'leaveRequest',
    'leaveBalance',
    'contract',
    'employeeProjectAssignment',
    'employeeLanguage',
    'promotionRecord',
    'mobilityRecord',
    'application',
    'candidate',
    'jobOpening',
    'recruitmentRequest',
    'employee',
    'session',
    'user',
    'service',
    'department',
    'position',
    'grade',
    'site',
    'directorate',
    'country',
    'project',
    'leaveType',
    'contractType',
    'trainingBudget',
    'incidentType',
    'preventionAction',
    'preventionMeeting',
    'recruitmentSource',
    'exitReason',
    'probationReview',
    'successionPlan',
    'employeeDocument',
    'alert',
    'setting',
    'language',
  ];

  for (const table of tables) {
    try {
      // @ts-ignore - dynamic table access
      await prisma[table].deleteMany();
    } catch (error) {
      // Table might not exist yet, ignore
    }
  }
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
