export const floatToPercentage = (val) => {
  if (val == null) {
    return null
  }
  return parseFloat(val * 100).toFixed(2)
}

export const ratioOrPercentage = (level) => (level <= 1 ? level * 100 : level)

export const tankLevelToPercentage = (val) => {
  if (val == null) {
    return null
  }
  const level = Number(val)
  // Signal K specifies a ratio, but some tank sources report percentages.
  return ratioOrPercentage(level).toFixed(2)
}
