const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Department = require('./models/Department');
const Classroom = require('./models/Classroom');

dotenv.config();

const departmentsData = [
  { name: 'Computer Science', code: 'CS', desc: 'Department of Computer Science' },
  { name: 'Mechanical Engineering', code: 'MECH', desc: 'Department of Mechanical Engineering' },
  { name: 'Civil Engineering', code: 'CIVIL', desc: 'Department of Civil Engineering' },
  { name: 'Electrical Engineering', code: 'EEE', desc: 'Department of Electrical & Electronics Engineering' },
  { name: 'Electronics Engineering', code: 'ECE', desc: 'Department of Electronics & Communication Engineering' },
  { name: 'Information Technology', code: 'IT', desc: 'Department of Information Technology' },
  { name: 'Physics', code: 'PHY', desc: 'Department of Physics' },
  { name: 'Mathematics', code: 'MATH', desc: 'Department of Mathematics' },
  { name: 'Chemistry', code: 'CHEM', desc: 'Department of Chemistry' },
  { name: 'Commerce', code: 'COM', desc: 'Department of Commerce' }
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB. Wiping existing structural collections...');
    
    // Warning: wiping existing collections for clean insert
    await Department.deleteMany({});
    await Classroom.deleteMany({});

    console.log('Inserting Departments & Classrooms...');

    for (const dept of departmentsData) {
      // 1. Create Department
      const newDept = await Department.create({
        name: dept.name,
        code: dept.code,
        description: dept.desc
      });

      // 2. Create corresponding Classrooms (I, II, III Year)
      const classesToInsert = [
        {
          name: `I Year ${dept.name}`,
          semester: 1,
          department: newDept._id
        },
        {
          name: `II Year ${dept.name}`,
          semester: 3,
          department: newDept._id
        },
        {
          name: `III Year ${dept.name}`,
          semester: 5,
          department: newDept._id
        }
      ];

      await Classroom.insertMany(classesToInsert);
      console.log(`+ Created ${dept.name} with 3 classrooms (I, II, III Year).`);
    }

    console.log('Seeding completed successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
