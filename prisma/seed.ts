const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.savedCollege.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.college.deleteMany({});
  await prisma.user.deleteMany({});

  // Create default test user
  const hashedPassword = await bcrypt.hash('password123', 12);
  const testUser = await prisma.user.create({
    data: {
      name: 'Alex Student',
      email: 'student@college.edu',
      password: hashedPassword,
      role: 'student',
    },
  });

  const reviewerUser = await prisma.user.create({
    data: {
      name: 'Priya Sharma',
      email: 'priya@college.edu',
      password: hashedPassword,
      role: 'student',
    },
  });

  console.log(`Default users created: ${testUser.email} and ${reviewerUser.email}`);

  // College Data
  const collegesData = [
    {
      name: 'Indian Institute of Technology Bombay (IITB)',
      location: 'Mumbai',
      state: 'Maharashtra',
      description: 'Established in 1958, IIT Bombay is a premier public technical and research university located in Powai, Mumbai. It is globally recognized for its academic excellence, top-tier faculty, and outstanding campus placements.',
      image: 'https://picsum.photos/1200/700?random=5',

      gallery: [
        'https://picsum.photos/1200/700?random=51',
  'https://picsum.photos/1200/700?random=52',
  'https://picsum.photos/1200/700?random=53'
      ],
      rating: 4.8,
      fees: 220000,
      courses: [
        { name: 'B.Tech in Computer Science', duration: '4 Years', fees: 220000 },
        { name: 'B.Tech in Electrical Engineering', duration: '4 Years', fees: 220000 },
        { name: 'M.Tech in Microelectronics', duration: '2 Years', fees: 110000 },
        { name: 'MBA in Management', duration: '2 Years', fees: 450000 }
      ],
      highestPackage: 85.0,
      averagePackage: 21.82,
      placementRate: 96.5,
    },
    {
      name: 'Indian Institute of Technology Delhi (IITD)',
      location: 'New Delhi',
      state: 'Delhi',
      description: 'IIT Delhi is a prestigious public research university located in Hauz Khas, New Delhi. Known for its strong alumni network and entrepreneurial culture, it consistently ranks among the top engineering institutes in India.',
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=60',
      gallery: [
        'https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?w=600&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=600&auto=format&fit=crop&q=60'
      ],
      rating: 4.7,
      fees: 225000,
      courses: [
        { name: 'B.Tech in Computer Science & Engineering', duration: '4 Years', fees: 225000 },
        { name: 'B.Tech in Mechanical Engineering', duration: '4 Years', fees: 225000 },
        { name: 'M.Tech in VLSI Design', duration: '2 Years', fees: 115000 }
      ],
      highestPackage: 90.0,
      averagePackage: 20.4,
      placementRate: 95.0,
    },
    {
      name: 'BITS Pilani (Pilani Campus)',
      location: 'Pilani',
      state: 'Rajasthan',
      description: 'Birla Institute of Technology & Science, Pilani is a leading private deemed university. It is famous for its unique "no reservation" and "no attendance policy", promoting high academic freedom and self-driven learning.',
      image: 'https://images.unsplash.com/photo-1527891751199-7225231a68dd?w=800&auto=format&fit=crop&q=60',
      gallery: [
        'https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=60'
      ],
      rating: 4.6,
      fees: 480000,
      courses: [
        { name: 'B.E. in Computer Science', duration: '4 Years', fees: 480000 },
        { name: 'B.E. in Electronics & Communication', duration: '4 Years', fees: 480000 },
        { name: 'M.Sc. in Physics (Dual Degree)', duration: '5 Years', fees: 480000 }
      ],
      highestPackage: 60.75,
      averagePackage: 19.5,
      placementRate: 92.0,
    },
    {
      name: 'Vellore Institute of Technology (VIT)',
      location: 'Vellore',
      state: 'Tamil Nadu',
      description: 'VIT Vellore is a private research university renowned for its diverse student community, international exposure, and rigorous credit-based learning system. It offers extensive engineering and science courses.',
      image: 'https://images.unsplash.com/photo-1607237138185-eedd996e5b09?w=800&auto=format&fit=crop&q=60',
      gallery: [
        'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=600&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=600&auto=format&fit=crop&q=60'
      ],
      rating: 4.2,
      fees: 198000,
      courses: [
        { name: 'B.Tech in Computer Science', duration: '4 Years', fees: 198000 },
        { name: 'B.Tech in Information Technology', duration: '4 Years', fees: 195000 },
        { name: 'MCA in Computer Applications', duration: '2 Years', fees: 140000 }
      ],
      highestPackage: 44.0,
      averagePackage: 9.2,
      placementRate: 88.0,
    },
    {
      name: 'Delhi University - Shri Ram College of Commerce (SRCC)',
      location: 'Delhi',
      state: 'Delhi',
      description: 'SRCC is the premier institution for commerce and economics education in India. Established in 1926, it is highly sought after by students aiming for high-profile careers in finance, economics, and corporate consultancy.',
      image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60',
      gallery: [
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=60'
      ],
      rating: 4.5,
      fees: 30000,
      courses: [
        { name: 'B.Com (Hons)', duration: '3 Years', fees: 30000 },
        { name: 'B.A. (Hons) Economics', duration: '3 Years', fees: 30000 },
        { name: 'M.Com', duration: '2 Years', fees: 32000 }
      ],
      highestPackage: 35.0,
      averagePackage: 10.15,
      placementRate: 86.0,
    },
    {
      name: 'Manipal Institute of Technology (MIT)',
      location: 'Manipal',
      state: 'Karnataka',
      description: 'MIT Manipal is a private constituent institute of Manipal Academy of Higher Education. Located in a scenic coastal town, it offers a vibrant campus life alongside top-tier technical and engineering curriculums.',
      image: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=800&auto=format&fit=crop&q=60',
      gallery: [
        'https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1607237138185-eedd996e5b09?w=600&auto=format&fit=crop&q=60'
      ],
      rating: 4.1,
      fees: 335000,
      courses: [
        { name: 'B.Tech in Computer Science', duration: '4 Years', fees: 335000 },
        { name: 'B.Tech in Aeronautical Engineering', duration: '4 Years', fees: 310000 },
        { name: 'M.Tech in Computer Science', duration: '2 Years', fees: 210000 }
      ],
      highestPackage: 54.75,
      averagePackage: 12.59,
      placementRate: 90.0,
    },
    {
      name: 'International Institute of Information Technology (IIITH)',
      location: 'Hyderabad',
      state: 'Telangana',
      description: 'IIIT Hyderabad is a prestigious private research university. It is specialized in computer science, electronics, and research, with an exceptional placement record matching or exceeding old IITs.',
      image: 'https://picsum.photos/1200/700?random=7',
gallery: [
  'https://picsum.photos/1200/700?random=71',
  'https://picsum.photos/1200/700?random=72',
  'https://picsum.photos/1200/700?random=73'
],
      rating: 4.8,
      fees: 360000,
      courses: [
        { name: 'B.Tech in Computer Science & Engineering', duration: '4 Years', fees: 360000 },
        { name: 'B.Tech in Electronics & Communication', duration: '4 Years', fees: 360000 },
        { name: 'Dual Degree (B.Tech + M.S. by Research)', duration: '5 Years', fees: 360000 }
      ],
      highestPackage: 102.0,
      averagePackage: 30.0,
      placementRate: 98.0,
    },
    {
      name: 'RV College of Engineering (RVCE)',
      location: 'Bengaluru',
      state: 'Karnataka',
      description: 'RVCE is a private technical co-educational college in Bengaluru. It is highly preferred by engineering aspirants in Karnataka due to its proximity to India\'s IT hub and excellent placement linkages.',
      image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60',
      gallery: [
        'https://images.unsplash.com/photo-1527891751199-7225231a68dd?w=600&auto=format&fit=crop&q=60'
      ],
      rating: 4.3,
      fees: 250000,
      courses: [
        { name: 'B.E. in Computer Science & Engineering', duration: '4 Years', fees: 250000 },
        { name: 'B.E. in Information Science & Engineering', duration: '4 Years', fees: 240000 },
        { name: 'M.Tech in Software Engineering', duration: '2 Years', fees: 150000 }
      ],
      highestPackage: 62.0,
      averagePackage: 11.4,
      placementRate: 91.0,
    }
  ];

  for (const college of collegesData) {
    const createdCollege = await prisma.college.create({
      data: college,
    });
    console.log(`Created college: ${createdCollege.name}`);

    // Create a default review for each college
    await prisma.review.create({
      data: {
        rating: Math.round(college.rating),
        comment: `Excellent academic infrastructure and stellar coding culture. The faculty are extremely supportive, and the campus environment is very student-friendly. Highly recommended for future tech leaders!`,
        userId: reviewerUser.id,
        collegeId: createdCollege.id,
      },
    });
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
