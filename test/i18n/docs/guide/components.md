# Component bodies

A container component takes markdown in its body. This page exists so the build
can assert that the body is *rendered* rather than printed as source.

<WNote type="tip" title="Note with markdown">
  The body holds `inline code` and **bold text**, which must not show up with the
  backticks and asterisks the author typed.
</WNote>

<WNote type="info" title="Note with a list">
  - first item
  - second item
</WNote>

<WCard title="Card" link="/guide/">
  A linked card body keeps its `inline code` and **emphasis**.
</WCard>

<WCard title="Plain card">
  An unlinked card body can hold [a link](/guide/) as well.
</WCard>

## Steps

`WSteps` numbers its `WStep` children.

<WSteps>
<WStep title="one">
  First.
</WStep>
<WStep title="two">
  Second.
</WStep>
<WStep title="three">
  Third.
</WStep>
<WStep title="four">
  Fourth.
</WStep>
</WSteps>
