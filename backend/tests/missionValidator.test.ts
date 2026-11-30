import { describe, it, expect } from 'vitest';
import { MissionValidator } from '../src/services/missionValidator.js';
import { VisionAnalysisResult } from '../src/types/index.js';

describe('MissionValidator Service', () => {
  it('validates a successful match for Explorer writing mission', () => {
    const vision: VisionAnalysisResult = {
      detected_objects: [
        {
          label: 'pencil',
          description: 'A wooden graphite writing pencil',
          visible_features: ['elongated shaft', 'sharpened graphite tip'],
          category: 'writing_instrument',
        },
      ],
      image_observations: 'Student holding a pencil.',
      ambiguities_or_limitations: [],
      is_simulated: false,
    };

    const result = MissionValidator.validate('exp-01-writing', vision, false, false);
    expect(result.isSuccess).toBe(true);
    expect(result.scoreAwarded).toBe(100);
    expect(result.isInconclusive).toBe(false);
    expect(result.matchedObject).toContain('pencil');
  });

  it('awards 70 points when hint was used on a successful mission', () => {
    const vision: VisionAnalysisResult = {
      detected_objects: [
        {
          label: 'ballpoint pen',
          description: 'A blue writing pen',
          visible_features: ['plastic clip', 'rollerball tip'],
          category: 'writing_instrument',
        },
      ],
      image_observations: 'A pen on the table.',
      ambiguities_or_limitations: [],
    };

    const result = MissionValidator.validate('exp-01-writing', vision, true, false);
    expect(result.isSuccess).toBe(true);
    expect(result.scoreAwarded).toBe(70);
  });

  it('rejects an incorrect object without penalizing or deducting points', () => {
    const vision: VisionAnalysisResult = {
      detected_objects: [
        {
          label: 'water bottle',
          description: 'A blue plastic water container',
          visible_features: ['cylinder bottle', 'cap'],
          category: 'bottle',
        },
      ],
      image_observations: 'Student holding a water bottle.',
      ambiguities_or_limitations: [],
    };

    const result = MissionValidator.validate('exp-01-writing', vision, false, false);
    expect(result.isSuccess).toBe(false);
    expect(result.scoreAwarded).toBe(0);
    expect(result.isInconclusive).toBe(false);
    expect(result.feedbackMessage).toContain('Not quite');
  });

  it('flags inconclusive detection when no objects are detected or scene is blurry', () => {
    const vision: VisionAnalysisResult = {
      detected_objects: [],
      image_observations: 'The image is too blurry and dark to identify any clear object.',
      ambiguities_or_limitations: ['Severe motion blur'],
    };

    const result = MissionValidator.validate('exp-01-writing', vision, false, false);
    expect(result.isSuccess).toBe(false);
    expect(result.isInconclusive).toBe(true);
    expect(result.scoreAwarded).toBe(0);
    expect(result.feedbackMessage).toContain('Inconclusive detection');
  });

  it('validates color criteria for red object mission', () => {
    const vision: VisionAnalysisResult = {
      detected_objects: [
        {
          label: 'apple',
          description: 'A fresh red apple',
          visible_features: ['stem', 'smooth red skin'],
          estimated_color: 'crimson red',
        },
      ],
      image_observations: 'A shiny red fruit on the table.',
      ambiguities_or_limitations: [],
    };

    const result = MissionValidator.validate('exp-02-red', vision, false, false);
    expect(result.isSuccess).toBe(true);
    expect(result.scoreAwarded).toBe(100);
  });

  it('validates metal object detection for Inventor level', () => {
    const vision: VisionAnalysisResult = {
      detected_objects: [
        {
          label: 'house keys',
          description: 'Set of brass keys on ring',
          visible_features: ['metallic specular sheen', 'cut teeth'],
          category: 'metal_object',
        },
      ],
      image_observations: 'Metallic keys reflecting light.',
      ambiguities_or_limitations: [],
    };

    const result = MissionValidator.validate('inv-01-metal', vision, false, false);
    expect(result.isSuccess).toBe(true);
    expect(result.scoreAwarded).toBe(100);
  });

  it('does not pass writing mission on negations, empty labels, or partial substrings like "open"', () => {
    const emptyScene: VisionAnalysisResult = {
      detected_objects: [
        {
          label: 'empty desk',
          description: 'No pen or pencil is visible in the frame',
          visible_features: ['flat wooden surface'],
        },
      ],
      image_observations: 'No pen or writing tool shown.',
      ambiguities_or_limitations: [],
    };

    const emptyResult = MissionValidator.validate('exp-01-writing', emptyScene, false, false);
    expect(emptyResult.isSuccess).toBe(false);
    expect(emptyResult.isInconclusive).toBe(true);
    expect(emptyResult.scoreAwarded).toBe(0);

    const openHandScene: VisionAnalysisResult = {
      detected_objects: [
        {
          label: 'open hand',
          description: 'An empty open palm facing the camera, no pen visible',
          visible_features: ['fingers', 'palm'],
        },
      ],
      image_observations: 'Student showing an open hand with no pen.',
      ambiguities_or_limitations: [],
    };

    const handResult = MissionValidator.validate('exp-01-writing', openHandScene, false, false);
    expect(handResult.isSuccess).toBe(false);
    expect(handResult.isInconclusive).toBe(false);
    expect(handResult.scoreAwarded).toBe(0);
  });
});
