import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FeedbackModel, type FeedbackState } from '../../game/play/ui/feedback-model.ts';
import { chaosEvent } from '../../game/play/domain/chaos-event.ts';
import { RoundController } from '../../game/play/domain/round-controller.ts';
import { Reconciliation } from '../../game/play/domain/reconciliation.ts';
import { CHARM_TIMING } from '../../game/play/content/reconciliation.ts';
import { FEEDBACK } from '../../game/play/content/feedback.ts';

// eslint-disable-next-line max-lines-per-function -- Kleine Fixture hält echte Domain-Modelle und ihren lesenden Darstellungs-Snapshot zusammen.
function fixture() {
  const round = new RoundController({ minDurationMs: 1000, maxDurationMs: 1000 }, () => 0);
  const charm = new Reconciliation(() => 0);
  const state = (outcome: FeedbackState['outcome'] = null): FeedbackState => ({
    started: true,
    round: round.snapshot(),
    charm: charm.snapshot(),
    outcome,
  });

  return { round, charm, state, feedback: new FeedbackModel() };
}

// eslint-disable-next-line max-lines-per-function -- Derselbe Schaden darf auch nach Ablauf der Anzeige nicht erneut auftauchen; neue Stufen bleiben als begrenzte Gruppe sichtbar.
test('Punktefeedback ist pro Ereignis einmalig und zählt neue Schadensstufen', () => {
  const { feedback, state } = fixture();
  const event = chaosEvent('sofa', 'scratch', 1, 3);

  feedback.damage(event);
  feedback.damage(event);
  assert.equal(feedback.snapshot().sequence, 1);
  assert.equal(feedback.snapshot().messages.score?.value, 3);
  feedback.advance(2000, state());
  const sequence = feedback.snapshot().sequence;

  feedback.damage(event);
  assert.equal(feedback.snapshot().sequence, sequence);
  assert.equal(feedback.snapshot().messages.score, undefined);
  feedback.damage(chaosEvent('sofa', 'scratch', 2, 3));
  assert.equal(feedback.snapshot().messages.score?.value, 3);
});

// eslint-disable-next-line max-lines-per-function -- Echte Domain-Übergänge erzeugen genau einen Hinweis; wiederholtes Rendern verändert weder Punkte noch Phase.
test('Phasenhinweise folgen gültigen Übergängen ohne sich pro Frame zu wiederholen', () => {
  const { feedback, state, round } = fixture();

  feedback.advance(0, state());
  const first = feedback.snapshot().sequence;

  feedback.advance(16, state());
  assert.equal(feedback.snapshot().sequence, first);
  round.advance(1000, 25);
  feedback.advance(16, state());
  assert.equal(feedback.snapshot().messages.phase?.key, 'feedbackReturn');
  round.startReaction();
  feedback.advance(16, state());
  assert.equal(feedback.snapshot().messages.phase?.key, 'feedbackReaction');
  assert.equal(round.snapshot().finalChaosScore, 25);
});

// eslint-disable-next-line max-lines-per-function -- Richtige Eingabe, wiederholter Snapshot und tatsächlicher Timeout prüfen Ereignisabgrenzung am echten Minispiel.
test('Versöhnungsfeedback unterscheidet neue Treffer und Fehler', () => {
  const { feedback, state, charm } = fixture();

  charm.start(60);
  charm.confirm();
  charm.advance(CHARM_TIMING.cueMs);
  feedback.advance(0, state());
  charm.input(['left']);
  feedback.advance(16, state());
  assert.equal(feedback.snapshot().messages.charm?.key, 'feedbackCorrect');
  const sequence = feedback.snapshot().sequence;

  feedback.advance(16, state());
  assert.equal(feedback.snapshot().sequence, sequence);
  charm.advance(CHARM_TIMING.cueMs);
  charm.advance(charm.snapshot().remainingMs);
  feedback.advance(16, state());
  assert.equal(feedback.snapshot().messages.charm?.key, 'feedbackTimeout');
  assert.equal(feedback.snapshot().messages.charm?.tone, 'negative');
  assert.equal(charm.snapshot().failures, 1);
});

// eslint-disable-next-line max-lines-per-function -- Präsentationszeit ist unabhängig von Domain-Timern; Nullzeit friert ein, Ablauf entfernt ausschließlich die Anzeige.
test('Anzeigen altern nur mit aktiver Präsentationszeit und verändern keine Rundendaten', () => {
  const { feedback, state, round } = fixture();

  feedback.damage(chaosEvent('vase', 'break', 1, 25));
  feedback.advance(100, state());
  const before = feedback.snapshot().messages.score;

  feedback.advance(0, state());
  feedback.advance(NaN, state());
  assert.deepEqual(feedback.snapshot().messages.score, before);
  assert.equal(Object.isFrozen(before), true);
  feedback.advance(FEEDBACK.scoreMs, state());
  assert.equal(feedback.snapshot().messages.score, undefined);
  assert.equal(round.snapshot().elapsedMs, 0);
  assert.ok(FEEDBACK.charmMs < CHARM_TIMING.cueMs);
});

// eslint-disable-next-line max-lines-per-function -- Beide Zielaktionen müssen vor Saras tatsächlicher Ankunft eine eigene Phase zeigen.
test('Zielaktion kündigt Sara erst nach ihrem Ende an', () => {
  for (const goalAction of ['food', 'toy'] as const) {
    const { feedback, round, state } = fixture();

    round.advance(1000, 0);
    feedback.advance(1, { ...state(), goalAction });
    assert.equal(
      feedback.snapshot().messages.phase?.key,
      goalAction === 'food' ? 'feedbackEating' : 'feedbackPlaying',
    );
    feedback.advance(1, state());
    assert.equal(feedback.snapshot().messages.phase?.key, 'feedbackReturn');
  }
});

// eslint-disable-next-line max-lines-per-function -- Die gemeinsame Ereignisart behält pro Objekt ihre passende Wortwahl und eine deduplizierte Ereigniskennung.
test('Gemeinsame Ausleerereignisse unterscheiden Decke, Müll, Kekse und Futter', () => {
  for (const [kind, key] of [
    ['tablecloth', 'feedbackTablecloth'],
    ['trash-bin', 'feedbackTrashBin'],
    ['pantry', 'feedbackPantryTin'],
    ['pen-cup', 'feedbackPencils'],
    ['food-bag', 'feedbackFoodBag'],
    ['future-kind', 'feedbackFoodBag'],
  ] as const) {
    const feedback = new FeedbackModel();
    const event = chaosEvent('object', 'spill', 1, 12);

    feedback.damage(event, kind);
    feedback.damage(event, kind);
    assert.equal(feedback.snapshot().messages.score?.key, key);
    assert.equal(feedback.snapshot().messages.score?.value, 12);
    assert.equal(feedback.snapshot().sequence, 1);
  }
});

// eslint-disable-next-line max-lines-per-function -- Eine schnelle Kette prüft Bündelung, begrenzte Gruppenanzahl und verlustfreie Ereigniszählung zusammen.
test('Schadensketten bündeln gleiche Meldungen und fassen bei Überlauf ältere Gruppen zusammen', () => {
  const { feedback } = fixture();

  feedback.damage(chaosEvent('sofa', 'scratch', 1, 3));
  feedback.damage(chaosEvent('sofa', 'scratch', 2, 3));
  assert.deepEqual(
    feedback.snapshot().scores.map(({ key, count, value }) => ({ key, count, value })),
    [{ key: 'feedbackScratch', count: 2, value: 6 }],
  );
  feedback.damage(chaosEvent('plant', 'tip', 1, 6));
  feedback.damage(chaosEvent('vase', 'break', 1, 25));
  feedback.damage(chaosEvent('curtain', 'tear', 1, 4));
  const groups = feedback.snapshot().scores;

  assert.equal(groups.length, FEEDBACK.scoreGroups);
  assert.equal(groups[0].key, 'feedbackDamageCombo');
  assert.equal(groups[0].count, 3);
  assert.equal(
    groups.reduce((sum, group) => sum + group.count, 0),
    5,
  );
  assert.equal(
    groups.reduce((sum, group) => sum + group.value, 0),
    41,
  );
  assert.equal(Object.isFrozen(groups), true);
  assert.ok(groups.every(Object.isFrozen));
});

// eslint-disable-next-line max-lines-per-function -- Getrennte Ereigniszeiten prüfen unabhängigen Ablauf ohne verzögerte Anzeige oder wiederholte Schäden.
test('Jede Schadensgruppe pausiert und endet mit ihrer aktiven Präsentationszeit', () => {
  const { feedback, state } = fixture();

  feedback.damage(chaosEvent('sofa', 'scratch', 1, 3));
  feedback.advance(1000, state());
  feedback.damage(chaosEvent('plant', 'tip', 1, 6));
  const frozen = feedback.snapshot().scores;

  feedback.advance(0, state());
  feedback.advance(NaN, state());
  feedback.advance(-10, state());
  assert.deepEqual(feedback.snapshot().scores, frozen);
  feedback.advance(800, state());
  assert.deepEqual(
    feedback.snapshot().scores.map((group) => group.key),
    ['feedbackTip'],
  );
  feedback.advance(1000, state());
  assert.deepEqual(feedback.snapshot().scores, []);
  assert.equal(new FeedbackModel().snapshot().scores.length, 0);
});
