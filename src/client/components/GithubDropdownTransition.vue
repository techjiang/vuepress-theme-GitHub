<template>
  <ClientOnly>
    <Transition
      name="github-dropdown"
      appear
    >
      <slot />
    </Transition>
  </ClientOnly>
</template>
