-- Decision data, stage E3 (docs/EVENTS_PLAN.md §5.2, §5.3): the lesson
-- board, the warm-up, «Formules» and the teacher drawer.
insert into analytics.event_types (t, note) values
  ('question', 'a question started, resumed, done or left (settled, revealed, active time)'),
  ('step', 'a step shown, settled (how, wrong, help level, active time) or revealed'),
  ('line', 'an answer judged: right, partial, wrong (misconception id or unknown), invalid; never the line'),
  ('help', 'a help level opened (1 to 3)'),
  ('solo', 'J''écris seul: opened, closed, a proof checked'),
  ('warmup', 'a warm-up answer''s verdict, then its end'),
  ('teacher', 'the teacher drawer: ask, answer, no answer, understood, context, key, close; never the text'),
  ('formula_view', 'Formules: list, hide mode, rule card, feed'),
  ('formula_drill', 'Formules: one drill answer (verdict, trap id)'),
  ('formula_card', 'Formules: a new card seen or known'),
  ('formula_check', 'Formules: a quick check or review (start, answer, end)')
on conflict (t) do nothing;
