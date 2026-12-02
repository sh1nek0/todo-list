import { useRef } from 'react';
import { Icon } from '../../shared/ui/Icon';
import { BoardToolbar } from './components/BoardToolbar';
import { ListWindow } from './components/ListWindow';
import { initialBounds } from './model/board';
import { useBoard } from './model/useBoard';

/** Полотно связывает окна с моделью; прокрутка и выбранное окно не изменяют содержимое списков. */
export function Board() {
  const board = useBoard();
  const viewportRef = useRef<HTMLDivElement>(null);
  const selected = board.lists.find((list) => list.id === board.activeId);
  const width = Math.max(1000, ...board.lists.map((list) => list.x + list.width + 80));
  const height = Math.max(900, ...board.lists.map((list) => list.y + list.height + 80));

  function reveal(x: number, y: number, windowWidth: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTo({ left: Math.max(0, x - Math.max(16, (viewport.clientWidth - windowWidth) / 2)), top: Math.max(0, y - 24), behavior: 'instant' });
  }

  function createList() {
    const viewport = viewportRef.current;
    const bounds = initialBounds();
    const beside = selected && selected.x + selected.width + bounds.width + 48 <= (viewport?.scrollLeft ?? 0) + (viewport?.clientWidth ?? window.innerWidth);
    bounds.x = beside ? selected.x + selected.width + 24 : (viewport?.scrollLeft ?? 0) + 24 + (board.lists.length % 5) * 28;
    bounds.y = beside ? selected.y : (viewport?.scrollTop ?? 0) + 24 + (board.lists.length % 5) * 28;
    board.addList(bounds);
    // Размер полотна обновится в следующем кадре; после этого новое окно можно прокрутить в область просмотра.
    requestAnimationFrame(() => reveal(bounds.x, bounds.y, bounds.width));
  }

  return (
    <div className="board-workspace">
      <BoardToolbar
        lists={board.lists} selected={selected} onCreate={createList}
        onSelect={(id) => { board.selectList(id); const list = board.lists.find((item) => item.id === id); if (list) reveal(list.x, list.y, list.width); }}
        onReveal={() => { if (selected) reveal(selected.x, selected.y, selected.width); }}
        onBounds={(bounds) => { if (selected) board.updateBounds(selected.id, bounds); }}
      />
      {board.storageError && <div className="board-error" role="alert"><Icon name="alert" /><p>{board.storageError}</p></div>}
      <div className="board-viewport" ref={viewportRef} tabIndex={0} role="region" aria-label="Полотно со списками" aria-describedby="board-keyboard-hint">
        <div className="board-canvas" style={{ width, height }}>
          {board.lists.map((list) => (
            <ListWindow
              key={list.id} list={list} active={list.id === board.activeId}
              onSelect={() => board.selectList(list.id)}
              onBounds={(bounds) => board.updateBounds(list.id, bounds)}
              onRename={(title) => board.renameList(list.id, title)}
              onRemove={() => board.removeList(list.id)}
              onAddTask={(title) => board.addTask(list.id, title)}
              onToggleTask={(id) => board.toggleTask(list.id, id)}
              onRemoveTask={(id) => board.removeTask(list.id, id)}
            />
          ))}
        </div>
        {!board.lists.length && <div className="board-empty"><Icon name="list" /><h2>Чистое полотно для ваших дел</h2><p>Создайте первый список и расположите его как удобно.</p><button className="button-primary" type="button" onClick={createList}><Icon name="plus" />Создать список</button></div>}
      </div>
      <div className="board-bottom-bar"><span id="board-keyboard-hint">Тяните за ручку в шапке или угол. Стрелки на ручках: 10 px, с Shift — 1 px.</span><span>Списков: {board.lists.length} · Сохраняется в браузере</span></div>
    </div>
  );
}
