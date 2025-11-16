/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { PrismaClient, VehicleType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  await prisma.ride.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.priceRule.deleteMany();

  const priceRules = await Promise.all([
    prisma.priceRule.create({
      data: {
        vehicleType: VehicleType.ECONOMY,
        basePrice: 500,
        pricePerKm: 40,
        pricePerMin: 8,
        minimumPrice: 800,
        isActive: true,
      },
    }),
    prisma.priceRule.create({
      data: {
        vehicleType: VehicleType.COMFORT,
        basePrice: 800,
        pricePerKm: 60,
        pricePerMin: 12,
        minimumPrice: 1200,
        isActive: true,
      },
    }),
    prisma.priceRule.create({
      data: {
        vehicleType: VehicleType.PREMIUM,
        basePrice: 1500,
        pricePerKm: 100,
        pricePerMin: 20,
        minimumPrice: 2000,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Criadas ${priceRules.length} regras de preço`);

  const drivers: any[] = [];
  const locations = [
    { lat: -8.8384, lng: 13.2344 }, // Luanda Centro
    { lat: -8.85, lng: 13.25 }, // Maianga
    { lat: -8.82, lng: 13.23 }, // Ingombota
    { lat: -8.87, lng: 13.27 }, // Viana
    { lat: -8.81, lng: 13.22 }, // Talatona
  ];

  for (let i = 0; i < 20; i++) {
    const location = locations[i % locations.length];

    const driver = await prisma.driver.create({
      data: {
        name: `Motorista ${i + 1}`,
        email: `driver${i + 1}@txkabir.ao`,
        phone: `92345${String(i).padStart(4, '0')}`,
        rating: 3.5 + Math.random() * 1.5,
        totalRides: Math.floor(Math.random() * 500),
        isAvailable: Math.random() > 0.3,
        currentLat: location.lat + (Math.random() - 0.5) * 0.1,
        currentLng: location.lng + (Math.random() - 0.5) * 0.1,
        lastLocationUpdate: new Date(),
        vehicle: {
          create: {
            type: [
              VehicleType.ECONOMY,
              VehicleType.COMFORT,
              VehicleType.PREMIUM,
            ][Math.floor(Math.random() * 3)],
            brand: ['Toyota', 'Honda', 'Hyundai', 'Volkswagen'][
              Math.floor(Math.random() * 4)
            ],
            model: ['Corolla', 'Civic', 'Elantra', 'Jetta'][
              Math.floor(Math.random() * 4)
            ],
            year: 2018 + Math.floor(Math.random() * 6),
            plate: `LD-${String(i).padStart(2, '0')}-${String(i).padStart(2, '0')}-AA`,
            color: ['Branco', 'Preto', 'Prata', 'Azul'][
              Math.floor(Math.random() * 4)
            ],
            seats: 4,
          },
        },
      },
      include: {
        vehicle: true,
      },
    });

    drivers.push(driver);
  }

  console.log(`✅ Criados ${drivers.length} motoristas com veículos`);
  console.log('🎉 Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
