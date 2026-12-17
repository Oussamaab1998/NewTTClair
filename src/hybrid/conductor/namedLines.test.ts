import { openBoard } from './board.testHelper';
import { line, pick } from './playKit';

/**
 * The way students write function values and tangents (owner, 2026-12-17):
 * `f'(-1) = -3`, `f(-1) = 1`, `y = …`, `f(x) - (x - 1) = …`. These lines
 * came back «unreadable» before; each is judged like its plain form now.
 */
function stepTo(ex: string, q: string, card: string, before: string[] = []) {
  const board = openBoard(ex, q);
  for (const step of board.ctx.tour!.question.steps) {
    if (step.card === card) {
      break;
    }
    const id = `m${q}.${step.card}`;
    if (board.ctx.frames.get(id)!.frame.type === 'cards') {
      board.send(pick('k0'));
    } else {
      expect(board.send(line(before.shift()!)).reason).toBe('credit');
    }
  }
  expect(board.at()).toBe(`m${q}.${card}`);
  return board;
}

test('a tangent: f′(a), f(a) and y = … are read on our own exercise', () => {
  const b = stepTo('3s-etude-ex3', 'et3Q3b', 'c_slope');
  expect(b.send(line("f'(-1)=3(-1)(-1+2)=-3")).reason).toBe('credit');
  expect(b.at()).toBe('met3Q3b.c_value');
  expect(b.send(line('f(-1)=(-1)^3+3(-1)^2-1=1')).reason).toBe('credit');
  expect(b.at()).toBe('met3Q3b.c_line');
  expect(b.send(line('y=-3(x+1)+1')).reason).toBe('line_note');
  expect(b.send(line('y=-3x-2')).reason).toBe('credit');
});

test('another point or another name still reads nothing', () => {
  const b = stepTo('3s-etude-ex3', 'et3Q3b', 'c_slope');
  expect(b.send(line("f'(1)=-3")).reason).toBe('unreadable');
  expect(b.send(line("g'(-1)=-3")).reason).toBe('unreadable');
  expect(b.at()).toBe('met3Q3b.c_slope');
});

test('a wrong value after the name is still wrong, not credited', () => {
  const b = stepTo('3s-etude-ex3', 'et3Q3b', 'c_slope');
  expect(b.send(line("f'(-1)=3")).reason).not.toBe('credit');
  expect(b.at()).toBe('met3Q3b.c_slope');
});

test('the other AI’s function study: f(a) =, f′(a) = and f(x) − (x − 1) =', () => {
  expect(
    stepTo('4s-etude-ex1', 'eu1Q3b', 'c_top').send(line('f(-3)=-6')).reason,
  ).toBe('credit');
  expect(
    stepTo('4s-etude-ex1', 'eu1Q5', 'c_slope').send(line("f'(0)=-3")).reason,
  ).toBe('credit');
  expect(
    stepTo('4s-etude-ex1', 'eu1Q2c1', 'c_rewrite').send(
      line('f(x)-(x-1)=4/(x+1)'),
    ).reason,
  ).toBe('credit');
});
