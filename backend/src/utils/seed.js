import bcrypt from 'bcryptjs';
import { ENV } from '../config/env.js';
import { AdminUser } from '../models/AdminUser.js';
import { Provider } from '../models/Provider.js';
import { Category } from '../models/Category.js';
import { Blog } from '../models/Blog.js';
import { Faq } from '../models/Faq.js';
import { Setting } from '../models/Setting.js';
import { MasterItem } from '../models/MasterItem.js';
import { LocationPage } from '../models/LocationPage.js';

import { PROVIDERS } from '../../../frontend/src/data/providers.js';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../../../frontend/src/data/blogs.js';
import { LOCATIONS } from '../../../frontend/src/data/locations.js';
import { SITE } from '../../../frontend/src/data/site.js';

export async function seedDatabaseIfEmpty() {
  // 1. Seed initial Admin User from .env if none exists
  const adminCount = await AdminUser.countDocuments();
  if (adminCount === 0 && ENV.ADMIN_EMAIL && ENV.ADMIN_PASSWORD) {
    const passwordHash = await bcrypt.hash(ENV.ADMIN_PASSWORD, 12);
    await AdminUser.create({
      name: ENV.ADMIN_NAME,
      email: ENV.ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role: 'super_admin',
      isActive: true,
    });
    console.log(`Seeded initial super_admin: ${ENV.ADMIN_EMAIL}`);
  }

  // 2. Seed Providers
  if ((await Provider.countDocuments()) === 0) {
    const docs = PROVIDERS.map((p) => ({
      slug: p.id,
      name: p.name,
      specialty: p.specialty,
      category: p.category,
      location: p.location,
      address: p.address,
      city: '',
      state: 'NY',
      zipCode: '',
      phone: '',
      email: '',
      website: '',
      description: '',
      experience: '',
      services: [],
      availability: '',
      image: p.image || '',
      insurance: p.insurance || ["Workers' Comp"],
      verified: Boolean(p.verified),
      featured: Boolean(p.featured),
      isActive: true,
    }));
    await Provider.insertMany(docs);
    console.log(`Seeded ${docs.length} providers.`);
  }

  // 3. Seed Blog Categories & Blogs
  let catMap = {};
  if ((await Category.countDocuments()) === 0) {
    const createdCats = await Category.insertMany(
      BLOG_CATEGORIES.map((c) => ({
        name: c.name,
        slug: c.slug,
        description: '',
        isActive: true,
      }))
    );
    createdCats.forEach((c) => {
      catMap[c.slug] = c._id;
    });
    console.log(`Seeded ${createdCats.length} blog categories.`);
  } else {
    const existingCats = await Category.find();
    existingCats.forEach((c) => {
      catMap[c.slug] = c._id;
    });
  }

  if ((await Blog.countDocuments()) === 0) {
    const blogDocs = BLOG_POSTS.map((b) => ({
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt || '',
      contentHtml: b.contentHtml,
      featuredImage: b.featuredImage || '',
      categories: (b.categories || []).map((c) => catMap[c.slug]).filter(Boolean),
      author: '',
      tags: [],
      seo: {
        title: b.seo?.title || b.title,
        description: b.seo?.description || '',
        keywords: '',
        canonical: b.seo?.canonical || '',
        robots: 'index, follow',
      },
      status: 'published',
      publishedAt: b.date ? new Date(b.date) : new Date(),
    }));
    await Blog.insertMany(blogDocs);
    console.log(`Seeded ${blogDocs.length} blog posts.`);
  }

  // 4. Seed FAQs
  if ((await Faq.countDocuments()) === 0) {
    const faqDocs = [];
    for (const loc of LOCATIONS) {
      (loc.faqs || []).forEach((f, idx) => {
        faqDocs.push({
          question: f.q,
          answer: f.a,
          category: loc.name,
          locationSlug: loc.slug,
          displayOrder: idx + 1,
          isActive: true,
          schemaEligible: true,
        });
      });
    }
    if (faqDocs.length > 0) {
      await Faq.insertMany(faqDocs);
      console.log(`Seeded ${faqDocs.length} FAQs.`);
    }
  }

  // 5. Seed Site Settings
  if ((await Setting.countDocuments()) === 0) {
    await Setting.create({
      key: 'site',
      siteName: SITE.name,
      phoneDisplay: SITE.phoneDisplay,
      appointmentPhoneDisplay: SITE.appointmentPhoneDisplay,
      email: SITE.email,
      address: SITE.address,
      hours: SITE.hours,
      disclaimer: SITE.disclaimer,
    });
    console.log('Seeded site settings.');
  }

  // 6. Seed Master Data (Specialties & Locations)
  if ((await MasterItem.countDocuments()) === 0) {
    const masterDocs = [
      { type: 'specialty', name: 'Physical Therapy', slug: 'physical-therapy', displayOrder: 1 },
      { type: 'specialty', name: 'Pain Management', slug: 'pain-management', displayOrder: 2 },
      { type: 'specialty', name: 'Chiropractic', slug: 'chiropractic', displayOrder: 3 },
      { type: 'specialty', name: 'Orthopedics', slug: 'orthopedics', displayOrder: 4 },
      { type: 'location', name: 'Queens', slug: 'queens', displayOrder: 1 },
      { type: 'location', name: 'Brooklyn', slug: 'brooklyn', displayOrder: 2 },
      { type: 'location', name: 'Bronx', slug: 'bronx', displayOrder: 3 },
      { type: 'location', name: 'Manhattan', slug: 'manhattan', displayOrder: 4 },
      { type: 'location', name: 'Staten Island', slug: 'staten-island', displayOrder: 5 },
      { type: 'location', name: 'Westchester', slug: 'westchester', displayOrder: 6 },
    ];
    await MasterItem.insertMany(masterDocs);
    console.log(`Seeded ${masterDocs.length} master items.`);
  }

  // 7. Seed Dynamic Location Pages (preserving WordPress URLs + SEO + interlinking)
  if ((await LocationPage.countDocuments()) === 0) {
    const pageDocs = LOCATIONS.map((loc) => {
      const otherLocations = LOCATIONS.filter((other) => other.slug !== loc.slug).map(
        (other) => ({
          label: `Workers Comp Doctor Near Me in ${other.name}`,
          url: other.path,
        })
      );
      const aboutParagraphs = loc.about?.paragraphs || [];
      return {
        name: loc.name,
        slug: loc.slug,
        path: loc.path,
        city: loc.name,
        state: 'NY',
        hero: loc.hero || { eyebrow: '', title: '', description: '' },
        trustBadges: loc.trustBadges || [],
        networkHeading: loc.networkHeading || '',
        networkDescription: loc.networkDescription || '',
        about: {
          eyebrow: loc.about?.eyebrow || '',
          title: loc.about?.title || '',
          image: loc.about?.image || '',
          content: aboutParagraphs.map((p) => `<p>${p}</p>`).join(''),
          paragraphs: aboutParagraphs,
        },
        conditionsEyebrow: loc.conditionsEyebrow || '',
        conditionsTitle: loc.conditionsTitle || '',
        conditions: loc.conditions || [],
        processEyebrow: 'How It Works',
        processTitle: loc.processTitle || '',
        steps: loc.steps || [],
        faqTitle: loc.faqTitle || '',
        faqs: loc.faqs || [],
        ctaBanner: loc.ctaBanner || { title: '', description: '' },
        internalLinksHeading: 'Explore Nearby Locations & Specialties',
        internalLinks: [
          ...otherLocations,
          { label: 'Explore Full Provider Network', url: '/provider-network/' },
          { label: 'View Medical Specialties', url: '/specialty/' },
        ],
        seo: {
          title: loc.seo?.title || '',
          description: loc.seo?.description || '',
          keywords: `workers comp doctor ${loc.name}, workers compensation doctor near me in ${loc.name}`,
          canonical: loc.seo?.canonical || '',
          robots: 'index, follow',
        },
        status: 'published',
        isActive: true,
      };
    });
    await LocationPage.insertMany(pageDocs);
    console.log(`Seeded ${pageDocs.length} location pages.`);
  }
}
