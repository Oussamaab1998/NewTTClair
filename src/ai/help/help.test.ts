/**
 * The help call (src/ai/help): the request it builds from the board, its
 * prompt, the checks of an answer, the call with a fake transport (never a
 * real call), the month's budget, and the free stand-in.
 */
import { CATALOG } from '../../app/exercises';
import { ladderFor } from '../../content/help/help';
import { questionCtx, startQuestion } from '../../hybrid/conductor/conductor';
import '../../method/library';
import { memoryLedger } from '../../planner/llm/costCap';
import { plain } from '../checks/lines';
import { createBudget } from '../budget/monthly';
import { AI_MODELS } from '../config';
import type { MessagesTransport, SendResult } from '../transport/messagesApi';
import type {
  ContentBlock,
  MessagesRequest,
  ToolResultBlock,
} from '../transport/wire';
import { forbiddenValues } from '../verify/message';
import { cannedHelp } from './canned';
import { answerText, helpRequest, ladderText } from './context';
import { createHelp, HELP_EXPECTED_USD } from './help';
import {
  HELP_PROPS_EXAMPLES,
  helpComponents,
  helpMenu,
  helpSchemaOf,
} from './menu';
import { resolveSpec } from '../../components/registry';
import { HELP_RULES, helpUserText, menuText } from './prompt';
import { HELP_TOOL, SCHEMA_TOOL } from './tool';
import type { HelpRequest, MenuEntry } from './types';
import { repairWords, verifyHelp } from './verify';

const TREE = 'bac2022p-sc-ex2';
const entry = CATALOG.find(e => e.id === TREE)!;
const loaded = entry.result.ok ? entry.result.loaded : null;
const ctx = () => questionCtx(loaded!, entry.raw as never, 't1');
const ladder = ladderFor(TREE, 't1', 'mt1.c_path')!;

function request(over: Partial<Parameters<typeof helpRequest>[0]> = {}) {
  const c = ctx();
  return helpRequest({
    ctx: c,
    state: startQuestion(c),
    ladder,
    level: 1,
    kind: 'explain',
    press: 1,
    solution: null,
    earlier: [],
    profile: 'new student, no history yet.',
    errors: { text: '', ids: [] },
    menu: [],
    ...over,
  });
}

const usage = {
  input: 2_000,
  cacheRead: 6_000,
  cacheWrite5m: 0,
  cacheWrite1h: 0,
  output: 1_000,
};

function reply(
  content: ContentBlock[],
  model: string = AI_MODELS.haiku,
  stopReason = 'tool_use',
): SendResult {
  return {
    ok: true,
    latencyMs: 5,
    attempts: 1,
    response: {
      id: 'msg',
      model,
      content,
      stopReason,
      refusalCategory: null,
      usage,
    },
  };
}

const answerCall = (input: unknown, id = 'tu1'): ContentBlock => ({
  type: 'tool_use',
  id,
  name: HELP_TOOL,
  input,
});

const GOOD = {
  blocks: [
    {
      type: 'ar',
      text: 'نفس الفكرة بطريقة أخرى: نمشيو على الثنية من الأوّل للآخر.',
    },
    {
      type: 'math',
      latex: '\\frac{1}{2} \\times \\frac{1}{5} = \\frac{1}{10}',
    },
    { type: 'ar', text: 'نضربو على طول الثنية، وهذا هو الحساب.' },
  ],
  component: null,
};

function fake(script: SendResult[]): {
  transport: MessagesTransport;
  sent: MessagesRequest[];
} {
  const sent: MessagesRequest[] = [];
  return {
    sent,
    transport: {
      send: async body => {
        sent.push(JSON.parse(JSON.stringify(body)) as MessagesRequest);
        const next = script.shift();
        if (!next) {
          throw new Error('no more scripted answers');
        }
        return next;
      },
    },
  };
}

const budget = (monthlyUsd = 8, dailyUsd = 1) => {
  const month = memoryLedger();
  return {
    month,
    budget: createBudget({ month, day: memoryLedger(), monthlyUsd, dailyUsd }),
  };
};

// ---------------------------------------------------------------------------

describe('the help request', () => {
  it('reads the step, the levels he read, and picks the model', () => {
    const r = request();
    // Sonnet answers every press (owner, 2026-11-23), past 75% of the month too.
    expect(r.model).toBe('sonnet');
    expect(r.context.text).toContain('question');
    expect(r.levelText).toContain("Level 1, L'idée");
    expect(r.levelText).not.toContain('Level 2');
    expect(request({ kind: 'example' }).model).toBe('sonnet');
  });

  it('gives every level he read, and the solution once revealed', () => {
    const t = ladderText(ladder, 'solution', 'p(A ∩ F) = 0,3');
    expect(t).toContain('Level 2');
    expect(t).toContain('Level 3');
    expect(t).toContain("He has seen the step's full solution");
    // Never the right values of the line to fill.
    for (const a of ladder.method.fill?.answer ?? []) {
      expect(t).not.toContain(`answer: ${a}`);
    }
  });
});

describe('the help prompt', () => {
  it('gives, never asks, never a value he has not found, Tunisian words', () => {
    expect(HELP_RULES).toContain('«Explique autrement»');
    expect(HELP_RULES).toContain('«Un autre exemple»');
    expect(HELP_RULES).toContain('Never ask him anything');
    expect(HELP_RULES).toContain('Never a value of his question');
    expect(HELP_RULES).toContain('never say which one is right');
    // LaTeX examples keep their backslash (a lost one is a control character).
    expect(HELP_RULES).toContain('\\binom{n}{k}, x \\in \\mathbb{R}');
    // No control character (a backspace from a lost backslash before b).
    expect([...HELP_RULES].some(c => c.charCodeAt(0) < 9)).toBe(false);
    expect(HELP_RULES).toContain('«الدالة»');
    expect(HELP_RULES).toContain('never \\mid');
  });

  it('puts his errors, his earlier help and the hidden values in the message', () => {
    const r: HelpRequest = {
      ...request({ press: 2 }),
      errors: 'His errors in «Mes erreurs»: - «On ajoute sur un chemin»',
      earlier: ['نضربو على طول الثنية'],
    };
    const u = helpUserText(r);
    expect(u).toContain('«Mes erreurs»');
    expect(u).toContain('he is still stuck after it');
    expect(u).toContain('press 2');
    if (r.context.hidden.length > 0) {
      expect(u).toContain('Values he has not found yet');
    }
  });

  it('lists the menu: the domain with schemas, other chapters by name', () => {
    const menu: MenuEntry[] = [
      { name: 'ProbabilityTree', when: 'a tree', props: '{nodes: Node[]}' },
      { name: 'FunctionPlot', when: 'a curve', props: null },
    ];
    const t = menuText(menu);
    expect(t).toContain('## ProbabilityTree');
    expect(t).toContain(`ask ${SCHEMA_TOOL}`);
    expect(t).toContain('- FunctionPlot: a curve');
    expect(menuText([])).toContain('empty');
  });
});

describe('the checks of a help answer', () => {
  it('passes a good answer', () => {
    const v = verifyHelp(GOOD as never, request());
    expect(v.ok).toBe(true);
  });

  it('refuses a false "=" and a value he has not found', () => {
    const r = request();
    const bad = verifyHelp(
      {
        blocks: [
          { type: 'ar', text: 'هذا مثال.' },
          { type: 'math', latex: '\\frac{1}{2} = \\frac{2}{3}' },
        ],
      },
      r,
    );
    expect(bad.ok).toBe(false);
    const hidden = forbiddenValues(r.context.verify, Number.POSITIVE_INFINITY);
    if (hidden.length > 0) {
      const leak = verifyHelp(
        {
          blocks: [
            { type: 'ar', text: 'هذا هو.' },
            { type: 'math', latex: `p = ${plain(hidden[0]!.value)}` },
          ],
        },
        r,
      );
      expect(leak.ok).toBe(false);
    }
  });

  it('refuses LaTeX inside a French line (it would show as raw text)', () => {
    const v = verifyHelp(
      {
        blocks: [
          { type: 'ar', text: 'ناخذو مثال صغير.' },
          { type: 'fr', text: 'Calculer p(\\overline{B}).' },
          { type: 'math', latex: '1 - \\frac{2}{5} = \\frac{3}{5}' },
        ],
      },
      request({ kind: 'example' }),
    );
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.reasons.join(' ')).toContain('fr block');
    }
  });

  it('wants a solved example to show its lines', () => {
    const v = verifyHelp(
      { blocks: [{ type: 'ar', text: 'ناخذو مثال صغير.' }] },
      request({ kind: 'example' }),
    );
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.reasons.join(' ')).toContain('solved example');
    }
  });

  it('refuses a component off the menu, or with props it cannot draw', () => {
    const off = verifyHelp(
      { ...GOOD, component: { name: 'Urn', props_json: '{}' } } as never,
      request(),
    );
    expect(off.ok).toBe(false);
    const invalid = verifyHelp(
      { ...GOOD, component: { name: 'Urn', props_json: '{}' } } as never,
      request({ menu: [{ name: 'Urn', when: 'an urn', props: null }] }),
    );
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.reasons.join(' ')).toContain('invalid_props');
    }
  });
});

describe('the help call', () => {
  it('answers on Sonnet with a cached prefix and charges the month', async () => {
    const f = fake([reply([answerCall(GOOD)], AI_MODELS.sonnet)]);
    const b = budget();
    const help = createHelp({ transport: f.transport, budget: b.budget });
    const r = await help(request());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.answer.model).toBe('sonnet');
      expect(r.answer.blocks).toHaveLength(3);
      expect(r.answer.refusals).toBe(0);
      expect(r.answer.costUsd).toBeGreaterThan(0);
    }
    expect(f.sent[0]!.model).toBe(AI_MODELS.sonnet);
    expect(f.sent[0]!.tools?.map(t => t.name)).toEqual([
      HELP_TOOL,
      SCHEMA_TOOL,
    ]);
    const sys = f.sent[0]!.system as { cache_control?: unknown }[];
    expect(sys[0]!.cache_control).toEqual({ type: 'ephemeral', ttl: '1h' });
    expect(b.month.get()).toBeGreaterThan(0);
  });

  it('asks again on Sonnet, from a fresh conversation, when an answer is refused', async () => {
    const bad = {
      blocks: [
        { type: 'ar', text: 'هذا مثال.' },
        { type: 'math', latex: '\\frac{1}{2} = \\frac{2}{3}' },
      ],
    };
    const f = fake([
      reply([answerCall(bad)]),
      reply([answerCall(GOOD, 'tu2')], AI_MODELS.sonnet),
    ]);
    const help = createHelp({
      transport: f.transport,
      budget: budget().budget,
    });
    const r = await help(request());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.answer.model).toBe('sonnet');
      expect(r.answer.refusals).toBe(1);
    }
    expect(f.sent[1]!.model).toBe(AI_MODELS.sonnet);
    expect(f.sent[1]!.messages).toHaveLength(1);
    expect(JSON.stringify(f.sent[1]!.messages)).toContain('was not shown');
  });

  it('gives up after three refused answers', async () => {
    const bad = { blocks: [{ type: 'math', latex: '1 = 2' }] };
    const f = fake([
      reply([answerCall(bad)]),
      reply([answerCall(bad, 'tu2')]),
      reply([answerCall(bad, 'tu3')]),
    ]);
    const help = createHelp({
      transport: f.transport,
      budget: budget().budget,
    });
    const r = await help(request());
    expect(r).toMatchObject({ ok: false, reason: 'refused', refusals: 3 });
    expect(f.sent.map(b => b.model)).toEqual([
      AI_MODELS.sonnet,
      AI_MODELS.sonnet,
      AI_MODELS.sonnet,
    ]);
  });

  it('makes no call when the month is spent, nor when one answer no longer fits the day', async () => {
    const f = fake([]);
    const b = budget(8);
    b.month.add(8);
    const help = createHelp({ transport: f.transport, budget: b.budget });
    expect(await help(request())).toMatchObject({ ok: false, reason: 'spent' });
    expect(f.sent).toHaveLength(0);

    // Sonnet stays the model: a day too short for one answer makes no call.
    const g = fake([]);
    const tight = budget(8, HELP_EXPECTED_USD.sonnet / 2);
    expect(
      await createHelp({ transport: g.transport, budget: tight.budget })(
        request({ kind: 'example' }),
      ),
    ).toMatchObject({ ok: false, reason: 'spent' });
    expect(g.sent).toHaveLength(0);
  });

  it('says offline when no answer comes, cancelled when he cancels', async () => {
    const down: SendResult = {
      ok: false,
      latencyMs: 5,
      attempts: 1,
      error: 'network',
      retryable: true,
    };
    const f = fake([down]);
    const help = createHelp({
      transport: f.transport,
      budget: budget().budget,
    });
    expect(await help(request())).toMatchObject({
      ok: false,
      reason: 'offline',
    });
    const ac = new AbortController();
    ac.abort();
    expect(await help(request(), ac.signal)).toMatchObject({
      ok: false,
      reason: 'cancelled',
    });
  });

  it('gives a component schema on request, then takes the answer', async () => {
    const ask: ContentBlock = {
      type: 'tool_use',
      id: 'ask1',
      name: SCHEMA_TOOL,
      input: { name: 'FunctionPlot' },
    };
    const f = fake([reply([ask]), reply([answerCall(GOOD, 'tu2')])]);
    const help = createHelp({
      transport: f.transport,
      budget: budget().budget,
      schemaOf: name => (name === 'FunctionPlot' ? '{fn: string}' : null),
    });
    const r = await help(request());
    expect(r.ok).toBe(true);
    const back = f.sent[1]!.messages.at(-1)!.content as ToolResultBlock[];
    expect(back[0]!.tool_use_id).toBe('ask1');
    expect(back[0]!.content).toBe('props: {fn: string}');
  });
});

describe('the free stand-in', () => {
  it('answers both buttons with checked blocks, never a call', async () => {
    const help = cannedHelp({ delayMs: 0 });
    for (const kind of ['explain', 'example'] as const) {
      const r = await help(request({ kind }));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.answer.source).toBe('canned');
        expect(answerText(r.answer.blocks).length).toBeGreaterThan(10);
      }
    }
  });
});

describe('the component menu', () => {
  it('offers every described component, the question’s family in full', () => {
    const all = helpComponents();
    expect(all).toEqual(
      expect.arrayContaining([
        'ProbabilityTree',
        'FunctionPlot',
        'GroupBoxes',
        'CompareTwo',
      ]),
    );
    const tree = helpMenu(ctx());
    const pt = tree.find(m => m.name === 'ProbabilityTree')!;
    expect(pt.props).not.toBeNull();
    expect(tree.find(m => m.name === 'FunctionPlot')!.props).toBeNull();
    expect(tree).toHaveLength(all.length);
    // An urn component's own urn fields are in its props (never the exercise's).
    expect(helpSchemaOf('Urn')).toContain('balls');
  });

  it('accepts a tree of his own numbers, refuses the exercise’s values', () => {
    const r = request({ kind: 'example', menu: helpMenu(ctx()) });
    const tree = {
      rootCount: 20,
      branches: [
        {
          id: 'a',
          latex: 'A',
          count: 10,
          children: [
            { id: 'a.f', latex: 'F', count: 4 },
            { id: 'a.nf', latex: '\\overline{F}', count: 6 },
          ],
        },
        {
          id: 'na',
          latex: '\\overline{A}',
          count: 10,
          children: [
            { id: 'na.f', latex: 'F', count: 7 },
            { id: 'na.nf', latex: '\\overline{F}', count: 3 },
          ],
        },
      ],
    };
    const ok = verifyHelp(
      {
        ...GOOD,
        component: {
          name: 'ProbabilityTree',
          props_json: JSON.stringify(tree),
        },
      } as never,
      r,
    );
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.component?.component).toBe('ProbabilityTree');
    }
    const broken = verifyHelp(
      {
        ...GOOD,
        component: { name: 'ProbabilityTree', props_json: '{"rootCount": 3}' },
      } as never,
      r,
    );
    expect(broken.ok).toBe(false);
  });
});

describe('an analysis example with a curve of its own', () => {
  const EX4 = 'bac2022c-ex4';
  const ex4 = CATALOG.find(e => e.id === EX4)!;
  const ex4Loaded = ex4.result.ok ? ex4.result.loaded : null;
  const ex4Request = () => {
    const c = questionCtx(ex4Loaded!, ex4.raw as never, 'A1');
    return helpRequest({
      ctx: c,
      state: startQuestion(c),
      ladder: ladderFor(EX4, 'A1', 'mA1.c_domain')!,
      level: 2,
      kind: 'example',
      press: 1,
      solution: null,
      earlier: [],
      profile: '',
      errors: { text: '', ids: [] },
      menu: helpMenu(c),
    });
  };
  const blocks = [
    { type: 'ar', text: 'ناخذو la fonction هذي، ونعوّضو la variable بعكسها.' },
    { type: 'math', latex: '(-x)^{2} + 1 = x^{2} + 1' },
  ];

  it('offers the analysis components in full, with the expr: rule', () => {
    const menu = helpMenu(questionCtx(ex4Loaded!, ex4.raw as never, 'A1'));
    const fold = menu.find(m => m.name === 'FoldSymmetry')!;
    expect(fold.props).not.toBeNull();
    expect(fold.when).toContain('expr:');
    expect(menu.find(m => m.name === 'ProbabilityTree')!.props).toBeNull();
  });

  it('draws its own function, never one of the exercises', () => {
    const r = ex4Request();
    const own = verifyHelp(
      {
        blocks,
        component: {
          name: 'FoldSymmetry',
          props_json: JSON.stringify({
            fn: 'expr:(e^x+e^(-x))/2',
            domain: [-2, 2],
          }),
        },
      } as never,
      r,
    );
    expect(own.ok).toBe(true);
    const theirs = verifyHelp(
      {
        blocks,
        component: {
          name: 'FoldSymmetry',
          props_json: JSON.stringify({ fn: 'f_ex4', domain: [-2, 2] }),
        },
      } as never,
      r,
    );
    expect(theirs.ok).toBe(false);
    if (!theirs.ok) {
      expect(theirs.reasons.join(' ')).toContain('expr:');
    }
  });
});

describe('fixes from the live measurement (2026-11-23)', () => {
  it('gives props examples that draw', () => {
    for (const [name, json] of Object.entries(HELP_PROPS_EXAMPLES)) {
      const r = resolveSpec({
        component: name as never,
        props: JSON.parse(json!),
      });
      expect({ name, ok: r.ok }).toEqual({ name, ok: true });
    }
  });

  it('takes an elided French word inside Arabic (l’exponentielle, D107)', () => {
    const v = verifyHelp(
      {
        blocks: [
          {
            type: 'ar',
            text: "نبدّلو l'exposant السالب بكسر، وهكّا l'exponentielle تولّي تحت.",
          },
          { type: 'math', latex: 'e^{-x} = \\frac{1}{e^{x}}' },
        ],
      } as never,
      request(),
    );
    expect(v.ok).toBe(true);
  });

  it('swaps the known non-Tunisian words instead of refusing', () => {
    expect(repairWords('عندنا اثنين كورات، لكن واحدة حمراء.')).toBe(
      'عندنا زوز كورات، أما واحدة حمراء.',
    );
    expect(repairWords('واثنين')).toBe('وزوز');
    // Inside another word it stays.
    expect(repairWords('الاثنينية')).toBe('الاثنينية');
    const v = verifyHelp(
      {
        blocks: [
          { type: 'ar', text: 'ناخذو اثنين أمثلة صغار، لكن بأعداد أخرى.' },
          {
            type: 'math',
            latex: '\\frac{1}{2} \\times \\frac{1}{5} = \\frac{1}{10}',
          },
        ],
      } as never,
      request(),
    );
    expect(v.ok).toBe(true);
  });

  it('reads blocks a model sent as a JSON string', async () => {
    const f = fake([
      reply([
        answerCall({ blocks: JSON.stringify(GOOD.blocks), component: null }),
      ]),
    ]);
    const r = await createHelp({
      transport: f.transport,
      budget: budget().budget,
    })(request());
    expect(r.ok).toBe(true);
  });
});

describe('the language of the answer (D114)', () => {
  it('in French mode the turn asks for French blocks; the rules never move', () => {
    const r = request();
    expect(helpUserText(r)).not.toContain('Français simple');
    const fr = helpUserText({ ...r, language: 'fr' });
    expect(fr).toContain('He chose «Français simple»');
    expect(fr).toContain('no ar block');
    expect(fr.indexOf('# His language')).toBeLessThan(fr.indexOf('# Now'));
    expect(HELP_RULES).not.toContain('Français simple');
  });
});
