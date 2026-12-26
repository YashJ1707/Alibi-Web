import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approach, clampFocus, closeUpShot, createGesture, drag, focusFromPointer, frame, scaleFor, zoomTo } from '../src/scene/camera.ts';

const scene = { width: 1600, height: 900 };
const windows = [{ width: 1440, height: 760 }, { width: 390, height: 700 }, { width: 1920, height: 600 }];

/** No part of the window may fall outside the scene. */
function covers(view: { width: number; height: number }, f: ReturnType<typeof frame>) {
  assert.ok(f.x <= 1e-6 && f.y <= 1e-6, `${f.x} ${f.y}`);
  assert.ok(f.x + scene.width * f.scale >= view.width - 1e-6);
  assert.ok(f.y + scene.height * f.scale >= view.height - 1e-6);
  assert.ok(Math.abs(f.dx) <= 1 && Math.abs(f.dy) <= 1);
}

test('the scene covers the window wherever the camera is asked to look', () => {
  for (const view of windows) {
    assert.ok(scaleFor(view, scene, 1) * scene.width >= view.width);
    assert.equal(scaleFor(view, scene, 0.2), scaleFor(view, scene, 1), 'never zoomed out past cover');
    for (const zoom of [1, 1.06, 1.9]) {
      for (const focus of [{ x: -500, y: -500 }, { x: 800, y: 450 }, { x: 5000, y: 5000 }]) covers(view, frame(view, scene, focus, zoom));
    }
  }
});

test('the pointer pans from one edge to the other', () => {
  const view = windows[0]!;
  const left = frame(view, scene, focusFromPointer(view, scene, { x: 0, y: 0 }, 1.06), 1.06);
  const right = frame(view, scene, focusFromPointer(view, scene, { x: 1, y: 1 }, 1.06), 1.06);
  assert.ok(Math.abs(left.x) < 1e-6 && Math.abs(left.y) < 1e-6);
  assert.ok(Math.abs(right.x + scene.width * right.scale - view.width) < 1e-6);
  assert.deepEqual([left.dx, right.dx], [-1, 1]);
});

test('a drag pulls the room with the finger and stops at the edge', () => {
  const view = windows[1]!;
  const start = { x: 800, y: 450 };
  const moved = drag(view, scene, start, 100, 0, 1);
  assert.ok(Math.abs(moved.x - (800 - 100 / scaleFor(view, scene, 1))) < 1e-6);
  const far = drag(view, scene, start, -1e6, 0, 1);
  assert.deepEqual(far, clampFocus(view, scene, { x: 1e9, y: 450 }, 1));
  assert.deepEqual(drag(view, scene, far, 10, 0, 1).x < far.x, true, 'no dead travel after the edge');
});

test('zooming puts a thing where it was asked, when the edges allow', () => {
  const view = windows[0]!;
  const point = { x: 800, y: 450 };
  const focus = zoomTo(view, scene, point, 2, { x: 0.3, y: 0.5 });
  const f = frame(view, scene, focus, 2);
  assert.ok(Math.abs(f.x + point.x * f.scale - 0.3 * view.width) < 1e-6);
  covers(view, frame(view, scene, zoomTo(view, scene, { x: 40, y: 860 }, 2), 2));
});

test('the card of a close look never covers the thing', () => {
  for (const view of [{ width: 390, height: 640 }, { width: 1024, height: 620 }, { width: 768, height: 700 }, ...windows]) {
    for (let x = 100; x <= 1500; x += 100) {
      for (let y = 150; y <= 850; y += 50) {
        const shot = closeUpShot(view, scene, { x, y });
        const f = frame(view, scene, shot.focus, shot.zoom);
        covers(view, f);
        const at = { x: (f.x + x * f.scale) / view.width, y: (f.y + y * f.scale) / view.height };
        // The card: 46% of a phone's height, or at most 25rem and 42% of a wide window, plus its margin.
        const wide = (Math.min(400, 0.42 * view.width) + 24) / view.width;
        const where = `${view.width} ${x},${y} ${shot.card}`;
        if (shot.card === 'top') assert.ok(at.y > 0.48, where);
        else if (shot.card === 'bottom') assert.ok(at.y < 0.52, where);
        else if (shot.card === 'left') assert.ok(at.x > wide, where);
        else assert.ok(at.x < 1 - wide, where);
        assert.equal(shot.card === 'top' || shot.card === 'bottom', view.width < 760);
      }
    }
  }
});

test('the camera eases, and with reduced motion is simply there', () => {
  const at = { focus: { x: 0, y: 0 }, zoom: 1 };
  const goal = { focus: { x: 100, y: 50 }, zoom: 2 };
  const step = approach(at, goal, 16, false);
  assert.ok(step.focus.x > 0 && step.focus.x < 20 && step.zoom > 1 && step.zoom < 1.2);
  assert.deepEqual(approach(at, goal, 16, true), goal);
});

test('a drag is not a click, and a tap is', () => {
  const g = createGesture();
  g.down(1, 10, 10);
  assert.equal(g.move(1, 14, 10), null, 'a wobble');
  assert.equal(g.eatClick(), false);
  g.down(1, 10, 10);
  assert.deepEqual(g.move(1, 30, 10), { dx: 20, dy: 0, started: true });
  assert.deepEqual(g.move(1, 35, 12), { dx: 5, dy: 2, started: false });
  assert.equal(g.move(2, 90, 90), null, 'another finger');
  g.up();
  assert.equal(g.move(1, 90, 90), null);
  assert.equal(g.eatClick(), true);
  assert.equal(g.eatClick(), false);
});
