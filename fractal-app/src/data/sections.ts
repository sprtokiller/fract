export type SectionType = 'slide' | 'applet';
export type AppletKind = 'logistic' | 'bifurcation' | 'mandelbrot' | 'julia' | 'mandelbulb';

export interface SlideContent {
  title: string;
  eyebrow?: string;
  paragraphs: string[];
  bullets?: string[];
  formulaHtml?: string;
  keyInsight?: string;
  visual?: {
    type: 'placeholder' | 'svg' | 'image' | 'logo';
    label: string;
    description?: string;
    src?: string;
    author?: string;
  };
  ctaLabel?: string;
}

export interface SectionDefinition {
  id: string;
  type: SectionType;
  applet?: AppletKind;
  title: string;
  eyebrow?: string;
  step?: number;
  isMajorStep?: boolean;
  navLabel: string;
  content?: SlideContent;
}

export const sections: SectionDefinition[] = [
  {
    id: 'intro',
    type: 'slide',
    title: 'From a simple rule to infinite complexity',
    eyebrow: 'A mathematical journey into fractals',
    navLabel: 'Introduction',
    content: {
      title: 'From a simple rule to infinite complexity',
      eyebrow: 'A mathematical journey into fractals',
      paragraphs: [
        'Fractals are not just pretty pictures. They are visualisations of what happens when a simple rule is repeated again and again.',
        'In this application, we will follow five steps:',
      ],
      bullets: [
        'a simple equation,',
        'the transition into chaos,',
        'an infinitely detailed boundary,',
        'entire worlds hidden in a single parameter,',
        'a 3D fractal object.',
      ],
      keyInsight: 'Complexity often does not arise from adding rules, but from repeating a simple rule.',
      visual: {
        type: 'logo',
        src: '/InterBridge logo.svg',
        label: 'InterBridge logo',
        author: 'Vítězslav Kříž',
      },
      ctaLabel: 'Begin with the first rule',
    },
  },
  {
    id: 'slide-logistic',
    type: 'slide',
    step: 1,
    isMajorStep: true,
    title: '1. One equation, three worlds',
    eyebrow: 'The logistic map',
    navLabel: 'Step 1',
    content: {
      title: '1. One equation, three worlds',
      eyebrow: 'The logistic map',
      paragraphs: [
        'We begin with an equation that originally modelled simplified population growth. We have a value x, which represents the state of the system between 0 and 1. The parameter r determines how strongly the system grows.',
        'We read it as follows:',
      ],
      bullets: [
        'take the current state xₙ,',
        'multiply it by the growth parameter r,',
        'simultaneously constrain it by the factor (1 − xₙ),',
        'use the result as the next state.',
      ],
      formulaHtml: 'x<sub>n+1</sub> = r · x<sub>n</sub>(1 − x<sub>n</sub>)',
      keyInsight: 'Chaos can arise even from an equation that has just one line.',
      visual: {
        type: 'svg',
        label: 'Three modes of the logistic map',
        description: 'Stable value, oscillation, chaos',
      },
      ctaLabel: 'Open Logistic Map Explorer',
    },
  },
  {
    id: 'applet-logistic',
    type: 'applet',
    applet: 'logistic',
    step: 1,
    isMajorStep: true,
    title: 'Logistic Map Explorer',
    navLabel: 'Applet 1',
  },
  {
    id: 'slide-bifurcation',
    type: 'slide',
    step: 2,
    isMajorStep: true,
    title: '2. When chaos gets a map',
    eyebrow: 'The bifurcation diagram',
    navLabel: 'Step 2',
    content: {
      title: '2. When chaos gets a map',
      eyebrow: 'The bifurcation diagram',
      paragraphs: [
        'In the first step, we watched one system for a single value of r. Now we do something different: we take all possible values of r and, for each one, observe where the system ends up after many iterations.',
        'This produces the bifurcation diagram.',
      ],
      bullets: [
        'Each vertical slice corresponds to one value of r.',
        'The points show the long-term values of the system.',
        'First we see one branch, then two, then four, then many.',
        'In chaos, islands of order appear.',
      ],
      formulaHtml: 'x<sub>n+1</sub> = r · x<sub>n</sub>(1 − x<sub>n</sub>)',
      keyInsight: 'Chaos is not the absence of structure. It is often structure we have not yet learned to read.',
      visual: {
        type: 'image',
        src: '/map.png',
        label: 'Bifurcation diagram',
        description: 'Region of first bifurcation and an order window within chaos',
      },
      ctaLabel: 'Open Bifurcation Explorer',
    },
  },
  {
    id: 'applet-bifurcation',
    type: 'applet',
    applet: 'bifurcation',
    step: 2,
    isMajorStep: true,
    title: 'Bifurcation Explorer',
    navLabel: 'Applet 2',
  },
  {
    id: 'slide-mandelbrot',
    type: 'slide',
    step: 3,
    isMajorStep: true,
    title: '3. Every pixel as a small experiment',
    eyebrow: 'The Mandelbrot set',
    navLabel: 'Step 3',
    content: {
      title: '3. Every pixel as a small experiment',
      eyebrow: 'The Mandelbrot set',
      paragraphs: [
        'Now we move from the real line into the complex plane. We think of every point on the screen as a complex number c. For each point, we run the same experiment.',
        'The question is: does the value z escape to infinity, or does it remain bounded?',
      ],
      bullets: [
        'Each pixel corresponds to a different c.',
        'For each pixel, we repeat the same computation.',
        'The colour shows how quickly the value "escapes".',
        'The black region means the point probably remains bounded.',
        'The boundary of the set has infinitely detailed structure.',
      ],
      formulaHtml: 'z<sub>n+1</sub> = z<sub>n</sub><sup>2</sup> + c,&nbsp;&nbsp;z<sub>0</sub> = 0',
      keyInsight: 'A fractal is not a drawn shape. It is a map of computational results.',
      ctaLabel: 'Open Mandelbrot Explorer',
    },
  },
  {
    id: 'applet-mandelbrot',
    type: 'applet',
    applet: 'mandelbrot',
    step: 3,
    isMajorStep: true,
    title: 'Mandelbrot Explorer',
    navLabel: 'Applet 3',
  },
  {
    id: 'slide-julia',
    type: 'slide',
    step: 4,
    isMajorStep: true,
    title: '4. One point, an entire world',
    eyebrow: 'Julia sets',
    navLabel: 'Step 4',
    content: {
      title: '4. One point, an entire world',
      eyebrow: 'Julia sets',
      paragraphs: [
        'For the Mandelbrot set, we varied the parameter c for every pixel and always started with z₀ = 0. For a Julia set, we do the opposite:',
      ],
      bullets: [
        'the parameter c remains fixed,',
        'each pixel is the initial value z₀,',
        'we observe which points escape and which remain bounded.',
        'The Mandelbrot set is a map of parameters c.',
        'A Julia set is the world created by one specific c.',
      ],
      formulaHtml: 'z<sub>n+1</sub> = z<sub>n</sub><sup>2</sup> + c',
      keyInsight: 'The Mandelbrot set is a catalogue of possible Julia worlds.',
      visual: {
        type: 'image',
        src: '/julia.svg',
        label: 'Julia set illustration',
        description: 'Mandelbrot on the left with selected point c, Julia set on the right',
      },
      ctaLabel: 'Open Julia Playground',
    },
  },
  {
    id: 'applet-julia',
    type: 'applet',
    applet: 'julia',
    step: 4,
    isMajorStep: true,
    title: 'Mandelbrot + Julia Playground',
    navLabel: 'Applet 4',
  },
  {
    id: 'slide-mandelbulb',
    type: 'slide',
    step: 5,
    isMajorStep: true,
    title: '5. What if we lift the fractal into space?',
    eyebrow: 'The Mandelbulb',
    navLabel: 'Step 5',
    content: {
      title: '5. What if we lift the fractal into space?',
      eyebrow: 'The Mandelbulb',
      paragraphs: [
        'The Mandelbrot set lives in the complex plane. The Mandelbulb is an attempt to create an equally rich fractal object in 3D space.',
        'In 3D, we do not have ordinary complex numbers in the same form. The Mandelbulb therefore uses a spatial variant of point exponentiation – we convert the coordinates into spherical form, raise the "angle and distance" to a power, and add the original position.',
      ],
      bullets: [
        'The Mandelbulb is not merely a 2D image with depth.',
        'It is a 3D set of points that do not "escape" under iteration.',
        'We do not render it as a conventional mesh – we use raymarching.',
        'For each pixel, we find where the ray hits the surface.',
        'The result resembles a mathematical sculpture.',
      ],
      formulaHtml: 'p<sub>n+1</sub> = powerTransform(p<sub>n</sub>, N) + c',
      keyInsight: 'The Mandelbulb shows that fractal rules can produce an object that looks organic, yet arises purely from computation.',
      visual: {
        type: 'image',
        src: '/Spherical_with_grid.svg.png',
        label: 'Spherical Mandelbulb preview',
        description: 'Spherical coordinate grid illustrating the 3D fractal structure',
      },
      ctaLabel: 'Open Mandelbulb 3D Explorer',
    },
  },
  {
    id: 'applet-mandelbulb',
    type: 'applet',
    applet: 'mandelbulb',
    step: 5,
    isMajorStep: true,
    title: 'Mandelbulb 3D Explorer',
    navLabel: 'Applet 5',
  },
  {
    id: 'outro',
    type: 'slide',
    title: 'The fractal as a way of thinking',
    eyebrow: 'Conclusion',
    navLabel: 'Conclusion',
    content: {
      title: 'The fractal as a way of thinking',
      eyebrow: 'Conclusion',
      paragraphs: [
        'We have followed five steps:',
        '"When we understand fractals, we no longer merely see unusual images. We begin to perceive how simplicity can generate complexity."',
      ],
      bullets: [
        'a simple equation changed its behaviour according to a parameter,',
        'chaos proved to be structured,',
        'the complex plane produced an infinitely detailed boundary,',
        'one point became an entire Julia world,',
        'the same philosophy of iteration produced a 3D object.',
      ],
      keyInsight: 'Fractals are not just shapes. They are traces of repeated rules.',
    },
  },
];
