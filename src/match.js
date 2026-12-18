// Подбор напарника по формуле из Приложения 1 кейса.
// me — тот, кто ищет помощь, other — кандидат.

function subjects(list) {
  return list.map(item => item.subject)
}

function common(a, b) {
  return a.filter(x => b.includes(x))
}

// "очно / онлайн" -> ['очно', 'онлайн']
export function formats(student) {
  return student.format.split('/').map(f => f.trim())
}

export function commonFormats(a, b) {
  return common(formats(a), formats(b))
}

export function scorePair(me, other) {
  if (me.id === other.id) return null

  // кандидат должен уметь то, что мне нужно
  const useful = common(subjects(other.can_help), subjects(me.need_help))
  if (useful.length === 0) return null
  if (commonFormats(me, other).length === 0) return null

  // а это значит, что можно меняться: я тоже ему помогу
  const mutual = common(subjects(me.can_help), subjects(other.need_help))

  let score = 40
  if (mutual.length > 0) score += 30
  if (Math.abs(me.grade - other.grade) <= 1) score += 15
  if (me.school === other.school) score += 10
  if (other.rating >= 4.8) score += 5

  return { student: other, score, useful, mutual }
}

export function findMatches(me, students) {
  return students
    .map(other => scorePair(me, other))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || b.student.rating - a.student.rating || a.student.id - b.student.id)
}
