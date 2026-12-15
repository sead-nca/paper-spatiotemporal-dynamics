-- Highlight existing section numbers, without renumbering the manuscript.
function Header(h)
  local token = h.content[1]
  if h.level == 2 and token and token.t == 'Str' and token.text:match('^%d+%.$') then
    h.content[1] = pandoc.Span({token}, pandoc.Attr('', {'number'}))
    return h
  end
end

-- Some earlier preprints use a bold label and a paragraph after each chart.
-- Keep unlabelled (native Markdown) figure captions visible elsewhere.
function Para(p)
  if not p.content[1] or p.content[1].t ~= 'Strong' then return end
  local label = pandoc.utils.stringify(p.content[1])
  local class
  if label == 'Interactive Figure.' then class = 'lead-caption'
  elseif label:match('^Figure %d+%.$') or label:match('^Table %d+%.$') then
    class = 'legend-text'
  end
  if class then return pandoc.Div({p}, pandoc.Attr('', {class})) end
end

function Meta(meta)
  local notices = {}
  for _, name in ipairs({'notice.txt', 'LICENSE-Distill.txt', 'inter-LICENSE.txt', 'source-serif-4-LICENSE.txt'}) do
    local f = assert(io.open(quarto.utils.resolve_path(name), 'r'))
    table.insert(notices, f:read('*a'))
    f:close()
  end
  local text = table.concat(notices, '\n'):gsub('%-%-', '- -')
  meta['sead-notices'] = pandoc.MetaBlocks({pandoc.RawBlock('html', '<!--\n' .. text .. '\n-->')})
  return meta
end
