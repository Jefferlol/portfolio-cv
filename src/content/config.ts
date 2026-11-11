import { defineCollection, z } from 'astro:content';

const projectsCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    date: z.string(),
    summary: z.string(),
    tags: z.array(z.string()),
    liveUrl: z.string().optional(),
    repoUrl: z.string().optional(),
    metrics: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    ),
  }),
});

export const collections = {
  projects: projectsCollection,
};
