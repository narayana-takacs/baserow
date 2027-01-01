<template>
  <div class="logo">
    <img
      src="@elevate_theme/static/img/logo.png?url"
      alt="Elevate Psych Services"
      v-bind="$attrs"
      :class="[$attrs.class]"
    />
  </div>
</template>

<script>
export default {
  name: 'ElevateLogo',
  inheritAttrs: false,
}
</script>
