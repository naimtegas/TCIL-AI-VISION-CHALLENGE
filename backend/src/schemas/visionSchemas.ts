import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  image: z
    .string({ required_error: 'Image is required' })
    .min(100, 'Image payload is too small')
    .refine((data) => {
      // Must either start with data:image/ or be valid base64
      if (data.startsWith('data:image/')) {
        return /data:image\/(jpeg|jpg|png|webp);base64,/.test(data);
      }
      return data.length < 15 * 1024 * 1024; // 15MB base64 cap
    }, 'Unsupported image format. Please submit JPEG, PNG, or WebP.'),
  missionId: z.string({ required_error: 'missionId is required' }).min(1),
  hintUsed: z.boolean().optional().default(false),
  demoMode: z.boolean().optional().default(false),
});

export const detectedObjectSchema = z.object({
  label: z.string(),
  description: z.string().default(''),
  visible_features: z.array(z.string()).default([]),
  confidence_note: z.string().optional(),
  estimated_color: z.string().optional(),
  detected_shape: z.string().optional(),
  category: z.string().optional(),
});

export const modelVisionOutputSchema = z.object({
  detected_objects: z.array(detectedObjectSchema).default([]),
  image_observations: z.string().default('An object was presented to the vision system.'),
  ambiguities_or_limitations: z.array(z.string()).default([]),
  mission_evaluation: z
    .object({
      matches_mission: z.boolean(),
      reason: z.string().default(''),
      primary_candidate: z.string().default(''),
    })
    .optional(),
});

export const validateRequestSchema = z.object({
  missionId: z.string(),
  detectedObjects: z.array(detectedObjectSchema),
  imageObservations: z.string().optional(),
  hintUsed: z.boolean().optional().default(false),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
export type ModelVisionOutput = z.infer<typeof modelVisionOutputSchema>;
