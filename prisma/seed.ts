import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const subjects = [
  // From images, with Category: 'General' and Strand: grade level as string
  { Name: 'Filipino', Category: 'General', Strand: '2', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '3', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '4', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '5', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '6', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'Filipino', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
  { Name: 'MAPEH', Category: 'General', Strand: '2', EducationStage: 'Elementary' },
  { Name: 'MAPEH', Category: 'General', Strand: '3', EducationStage: 'Elementary' },
  { Name: 'MAPEH', Category: 'General', Strand: '4', EducationStage: 'Elementary' },
  { Name: 'MAPEH', Category: 'General', Strand: '5', EducationStage: 'Elementary' },
  { Name: 'MAPEH', Category: 'General', Strand: '6', EducationStage: 'Elementary' },
  { Name: 'MAPEH', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'MAPEH', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'MAPEH', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'MAPEH', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
  { Name: 'Science', Category: 'General', Strand: '3', EducationStage: 'Elementary' },
  { Name: 'Science', Category: 'General', Strand: '4', EducationStage: 'Elementary' },
  { Name: 'Science', Category: 'General', Strand: '5', EducationStage: 'Elementary' },
  { Name: 'Science', Category: 'General', Strand: '6', EducationStage: 'Elementary' },
  { Name: 'Science', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'Science', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'Science', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'Science', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
  { Name: 'Language', Category: 'General', Strand: '1', EducationStage: 'Elementary' },
  { Name: 'Reading and Literacy', Category: 'General', Strand: '1', EducationStage: 'Elementary' },
  { Name: 'Makabansa', Category: 'General', Strand: '1', EducationStage: 'Elementary' },
  { Name: 'Makabansa', Category: 'General', Strand: '2', EducationStage: 'Elementary' },
  { Name: 'Makabansa', Category: 'General', Strand: '3', EducationStage: 'Elementary' },
  { Name: 'GMRC', Category: 'General', Strand: '1', EducationStage: 'Elementary' },
  { Name: 'GMRC', Category: 'General', Strand: '2', EducationStage: 'Elementary' },
  { Name: 'GMRC', Category: 'General', Strand: '3', EducationStage: 'Elementary' },
  { Name: 'GMRC', Category: 'General', Strand: '4', EducationStage: 'Elementary' },
  { Name: 'GMRC', Category: 'General', Strand: '5', EducationStage: 'Elementary' },
  { Name: 'GMRC', Category: 'General', Strand: '6', EducationStage: 'Elementary' },
  { Name: 'Values Education', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'Values Education', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'Values Education', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'Values Education', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
  { Name: 'Mathematics', Category: 'General', Strand: '1', EducationStage: 'Elementary' },
  { Name: 'Mathematics', Category: 'General', Strand: '2', EducationStage: 'Elementary' },
  { Name: 'Mathematics', Category: 'General', Strand: '3', EducationStage: 'Elementary' },
  { Name: 'Mathematics', Category: 'General', Strand: '4', EducationStage: 'Elementary' },
  { Name: 'Mathematics', Category: 'General', Strand: '5', EducationStage: 'Elementary' },
  { Name: 'Mathematics', Category: 'General', Strand: '6', EducationStage: 'Elementary' },
  { Name: 'Mathematics', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'Mathematics', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'Mathematics', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'Mathematics', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
  { Name: 'Araling Panlipunan', Category: 'General', Strand: '4', EducationStage: 'Elementary' },
  { Name: 'Araling Panlipunan', Category: 'General', Strand: '5', EducationStage: 'Elementary' },
  { Name: 'Araling Panlipunan', Category: 'General', Strand: '6', EducationStage: 'Elementary' },
  { Name: 'Araling Panlipunan', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'Araling Panlipunan', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'Araling Panlipunan', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'Araling Panlipunan', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
  { Name: 'English', Category: 'General', Strand: '2', EducationStage: 'Elementary' },
  { Name: 'English', Category: 'General', Strand: '3', EducationStage: 'Elementary' },
  { Name: 'English', Category: 'General', Strand: '4', EducationStage: 'Elementary' },
  { Name: 'English', Category: 'General', Strand: '5', EducationStage: 'Elementary' },
  { Name: 'English', Category: 'General', Strand: '6', EducationStage: 'Elementary' },
  { Name: 'English', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'English', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'English', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'English', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
  { Name: 'EPP', Category: 'General', Strand: '4', EducationStage: 'Elementary' },
  { Name: 'EPP', Category: 'General', Strand: '5', EducationStage: 'Elementary' },
  { Name: 'TLE', Category: 'General', Strand: '6', EducationStage: 'Junior High School' },
  { Name: 'TLE', Category: 'General', Strand: '7', EducationStage: 'Junior High School' },
  { Name: 'TLE', Category: 'General', Strand: '8', EducationStage: 'Junior High School' },
  { Name: 'TLE', Category: 'General', Strand: '9', EducationStage: 'Junior High School' },
  { Name: 'TLE', Category: 'General', Strand: '10', EducationStage: 'Junior High School' },
];

async function main() {
  for (const subject of subjects) {
    await prisma.subject.create({
      data: subject,
    });
  }
  console.log('Subjects from images seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 