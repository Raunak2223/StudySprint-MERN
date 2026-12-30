function validate(input) {
  const {title, subject, due, done} = input || {}
  if (typeof title !== 'string' || !title.trim() || title.length > 90 ||
      typeof subject !== 'string' || !subject.trim() || subject.length > 30 ||
      typeof done !== 'boolean' || typeof due !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(due) || !Number.isFinite(Date.parse(due)) ||
      new Date(due).toISOString().slice(0,10) !== due) return null
  return {title:title.trim(),subject:subject.trim(),due,done}
}
module.exports = validate
