create table if not exists public.chatbot_faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(btrim(question)) between 1 and 180),
  answer text not null check (char_length(btrim(answer)) between 1 and 4000),
  keywords text[] not null default '{}'
    check (cardinality(keywords) between 1 and 12),
  is_active boolean not null default true,
  is_suggestion boolean not null default true,
  sort_order integer not null default 0 check (sort_order between 0 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists chatbot_faqs_question_lower_idx
  on public.chatbot_faqs (lower(question));
create index if not exists chatbot_faqs_suggestions_idx
  on public.chatbot_faqs (sort_order, created_at)
  where is_active and is_suggestion;

alter table public.chatbot_faqs enable row level security;

insert into public.chatbot_faqs (question, answer, keywords, is_suggestion, sort_order)
values
  (
    'What are your SEO package prices?',
    'Our SEO plans run from Basic to Platinum, with monthly prices from US$249 to US$1,199. Plans target 10–120 keywords and include technical/on-page SEO, content support, and reporting according to the selected tier. All SEO plans have a six-month minimum. Rankings are not guaranteed.',
    array['seo package prices', 'seo pricing', 'seo monthly rates'],
    true,
    10
  ),
  (
    'Show me your SMO plans',
    'Our SMO plans range from Bronze to Titanium, from US$149 to US$999 per month. Depending on the tier, they include 15–120 social posts per month, profile optimisation, content planning, channel support, and reporting. Organic follower, like, and view counts are not guaranteed.',
    array['smo plans', 'smo package pricing', 'social media package prices'],
    true,
    20
  ),
  (
    'How does Google Ads / PPC pricing work?',
    'PPC management is charged at the selected plan minimum or 12% of the monthly ad budget, whichever is higher. Current plan minimums are US$150 for Basic, US$300 for Silver, and US$400 for Gold. Advertising spend is separate and is not charged by this checkout.',
    array['ppc pricing', 'google ads management fee', 'ad spend fee'],
    true,
    30
  ),
  (
    'What email marketing plans do you offer?',
    'Email marketing has Starter, Growth, and Scale plans at US$99, US$199, and US$538 per month. They include 2, 4, and 8 campaigns per month respectively; segmentation and automation vary by tier. Email platform and sending fees are separate.',
    array['email marketing prices', 'email plan prices', 'email monthly rates'],
    true,
    40
  ),
  (
    'What services do you provide?',
    'Digital Wave Services provides SEO, social media marketing (SMO), Google Ads / PPC, email marketing, and website development. Website projects are scoped individually. Use the contact form to discuss your goals and request a quote.',
    array['what services', 'services offered', 'what do you provide'],
    false,
    50
  ),
  (
    'How can I request a custom website quote?',
    'Website development is scoped as a custom project rather than a monthly package. Share your goals, pages, and required features through the contact form and the team can discuss a tailored quote.',
    array['website quote', 'custom website project', 'website development quote'],
    false,
    60
  )
on conflict do nothing;
