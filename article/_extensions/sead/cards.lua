-- Only enhance a final, single [@key] in an explicit work card.
-- Without this filter citeproc handles the paragraph as an ordinary reference.
function Pandoc(doc)
  local works = {}
  for _, ref in ipairs(pandoc.utils.references(doc)) do
    works[ref.id] = ref
  end
  return doc:walk({Div = function(div)
    if not div.classes:includes("work-card") then return end
    local last = div.content[#div.content]
    local cite = last and last.t == "Para" and #last.content == 1 and last.content[1]
    if not (cite and cite.t == "Cite" and #cite.citations == 1) then
      error("End each .work-card with a separate [@key] paragraph")
    end
    local item = cite.citations[1]
    if #item.prefix > 0 or #item.suffix > 0 or item.mode ~= "NormalCitation" then
      error("Place locators or commentary outside the card link [@" .. item.id .. "]")
    end
    local work = works[item.id]
    if not (work and work.URL and work.title) then
      error("Missing work, title or URL for [@" .. item.id .. "]")
    end
    local url = pandoc.utils.stringify(work.URL)
    local section = div.attributes["data-section"]
    if section and section ~= "" then
      url = url:gsub("#.*$", "") .. "#" .. section:gsub("^#", "")
    end
    last.content = {pandoc.Link(work.title, url)}
    div.content[#div.content] = last
    return div
  end})
end
