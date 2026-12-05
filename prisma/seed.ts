import { PrismaClient, ProgressStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { INITIAL_DECKS } from "../data/decks";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding RecallForge database...");

  // Clear existing data in dependency order so re-running seed is idempotent
  await prisma.cardProgress.deleteMany();
  await prisma.savedDeck.deleteMany();
  await prisma.flashcard.deleteMany();
  await prisma.deck.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  const [adminHash, instructorHash, userHash] = await Promise.all([
    bcrypt.hash("admin123", 10),
    bcrypt.hash("instructor123", 10),
    bcrypt.hash("user123", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      name: "Fatima Azhar (Admin)",
      email: "admin@test.com",
      passwordHash: adminHash,
      role: Role.ADMIN,
      dailyGoal: 30,
    },
  });

  const instructor = await prisma.user.create({
    data: {
      name: "Dr. Ayesha Khan (Instructor)",
      email: "instructor@test.com",
      passwordHash: instructorHash,
      role: Role.INSTRUCTOR,
      dailyGoal: 25,
    },
  });

  const normalUser = await prisma.user.create({
    data: {
      name: "Esha Aslam (Student)",
      email: "user@test.com",
      passwordHash: userHash,
      role: Role.USER,
      dailyGoal: 20,
    },
  });

  const secondUser = await prisma.user.create({
    data: {
      name: "Saira Irfan (Student)",
      email: "saira@test.com",
      passwordHash: userHash,
      role: Role.USER,
      dailyGoal: 15,
    },
  });

  // Seed all 16 curated decks from Assignment 3 mock data
  const seededDecks = [];
  for (let i = 0; i < INITIAL_DECKS.length; i++) {
    const deck = INITIAL_DECKS[i];
    // Assign some curated decks to instructor so the Instructor workspace has owned decks
    const authorId = i % 3 === 0 ? instructor.id : admin.id;

    const createdDeck = await prisma.deck.create({
      data: {
        slug: deck.id,
        title: deck.title,
        description: deck.description,
        category: deck.category,
        difficulty: deck.difficulty,
        estimatedMinutes: deck.estimatedMinutes,
        coverImage: deck.coverImage,
        isOfficial: true,
        isFeatured: i < 3,
        isPublic: true,
        authorId,
        tags: {
          connectOrCreate: deck.tags.map((tagName) => ({
            where: { name: tagName },
            create: { name: tagName },
          })),
        },
        cards: {
          create: deck.cards.map((card, cardIdx) => ({
            question: card.question,
            answer: card.answer,
            hint: card.hint,
            tag: card.tag,
            orderIndex: cardIdx,
          })),
        },
      },
      include: { cards: true },
    });

    seededDecks.push(createdDeck);
  }

  // Create a private custom deck owned by normalUser (user@test.com)
  await prisma.deck.create({
    data: {
      slug: "user-private-midterm-notes",
      title: "My CS4032 Midterm Revision",
      description:
        "Personal private study cards covering Next.js App Router, Prisma ORM, and JWT session checks.",
      category: "Web Development",
      difficulty: "Intermediate",
      estimatedMinutes: 8,
      coverImage: "/images/decks/custom-deck.svg",
      isOfficial: false,
      isFeatured: false,
      isPublic: false,
      authorId: normalUser.id,
      tags: {
        connectOrCreate: [
          { where: { name: "Midterm" }, create: { name: "Midterm" } },
          { where: { name: "Next.js" }, create: { name: "Next.js" } },
        ],
      },
      cards: {
        create: [
          {
            question: "Why must authorization be checked inside Route Handlers even when proxy.ts is configured?",
            answer:
              "Proxy is only the first perimeter check; Route Handlers and Server Actions must verify session, role, and ownership directly on the server before accessing the database.",
            hint: "Defense in depth on the server.",
            tag: "Security",
            orderIndex: 0,
          },
          {
            question: "Which Prisma method ensures passwordHash is excluded from API responses?",
            answer:
              "Using Prisma's `select` option to explicitly pick only safe fields like id, name, email, and role.",
            hint: "Explicit field projection.",
            tag: "Prisma",
            orderIndex: 1,
          },
        ],
      },
    },
  });

  // Create a private custom deck owned by secondUser (saira@test.com) for ownership testing
  await prisma.deck.create({
    data: {
      slug: "saira-private-forensics-deck",
      title: "Saira's Private Incident Response Notes",
      description:
        "Private study deck owned exclusively by Saira to verify cross-user ownership protection.",
      category: "Cybersecurity",
      difficulty: "Advanced",
      estimatedMinutes: 10,
      coverImage: "/images/decks/custom-deck.svg",
      isOfficial: false,
      isFeatured: false,
      isPublic: false,
      authorId: secondUser.id,
      tags: {
        connectOrCreate: [
          { where: { name: "Private" }, create: { name: "Private" } },
          { where: { name: "DFIR" }, create: { name: "DFIR" } },
        ],
      },
      cards: {
        create: [
          {
            question: "What is the order of volatility in digital forensics?",
            answer:
              "Collect the most volatile evidence first: CPU registers/cache, RAM, network state, running processes, disk storage, and finally backups/archival media.",
            hint: "RAM disappears before disk.",
            tag: "Forensics",
            orderIndex: 0,
          },
          {
            question: "Why is a write blocker used when imaging a suspect drive?",
            answer:
              "To prevent the forensic workstation from modifying timestamps or sectors on the original evidence drive, preserving integrity.",
            hint: "Chain of custody & integrity.",
            tag: "Evidence",
            orderIndex: 1,
          },
        ],
      },
    },
  });

  // Seed saved decks and study progress for user@test.com
  const netSecDeck = seededDecks.find((d) => d.slug === "network-security-essentials");
  const nextjsDeck = seededDecks.find((d) => d.slug === "nextjs-app-router");
  const dsaDeck = seededDecks.find((d) => d.slug === "data-structures-algorithms");

  if (netSecDeck) {
    await prisma.savedDeck.create({
      data: { userId: normalUser.id, deckId: netSecDeck.id },
    });
    for (let idx = 0; idx < Math.min(4, netSecDeck.cards.length); idx++) {
      await prisma.cardProgress.create({
        data: {
          userId: normalUser.id,
          deckId: netSecDeck.id,
          cardId: netSecDeck.cards[idx].id,
          status: idx < 3 ? ProgressStatus.KNOWN : ProgressStatus.REVIEW,
        },
      });
    }
  }

  if (nextjsDeck) {
    await prisma.savedDeck.create({
      data: { userId: normalUser.id, deckId: nextjsDeck.id },
    });
    for (let idx = 0; idx < Math.min(4, nextjsDeck.cards.length); idx++) {
      await prisma.cardProgress.create({
        data: {
          userId: normalUser.id,
          deckId: nextjsDeck.id,
          cardId: nextjsDeck.cards[idx].id,
          status: ProgressStatus.KNOWN,
        },
      });
    }
  }

  if (dsaDeck) {
    for (let idx = 0; idx < Math.min(4, dsaDeck.cards.length); idx++) {
      await prisma.cardProgress.create({
        data: {
          userId: normalUser.id,
          deckId: dsaDeck.id,
          cardId: dsaDeck.cards[idx].id,
          status: idx < 2 ? ProgressStatus.KNOWN : ProgressStatus.REVIEW,
        },
      });
    }
  }

  const totalDecks = await prisma.deck.count();
  const totalCards = await prisma.flashcard.count();
  console.log(
    `Seeded 4 users, ${totalDecks} decks, and ${totalCards} flashcards successfully.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
