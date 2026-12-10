<template>
  <v-snackbar
    v-model="open"
    :color="type"
    :timeout="timeout"
    elevation="24"
    multi-line
    top
    centered
  >
    <div>
      <span class="text-pre-wrap">{{ localizedText || $t('app.general.msg.saved') }}</span>
      <details v-if="localizedText !== text">
        <summary>{{ $t('app.klippy.original_message') }}</summary>
        <span class="text-pre-wrap">{{ text }}</span>
      </details>
    </div>

    <template #action="{ attrs }">
      <app-btn
        dark
        v-bind="attrs"
        @click="open = false"
      >
        {{ $t('app.general.btn.close') }}
      </app-btn>
    </template>
  </v-snackbar>
</template>

<script lang="ts">
import Vue from 'vue'
import { Component, Prop, VModel } from 'vue-property-decorator'
import type { FlashMessageTypes } from '@/types'
import { localizeKlippyMessage } from '@/util/klippy-status'

@Component({})
export default class FlashMessage extends Vue {
  @VModel({ type: Boolean })
  open?: boolean

  @Prop({ type: String, default: 'dark' })
  readonly type!: FlashMessageTypes

  @Prop({ type: String, default: '' })
  readonly text!: string

  @Prop({ type: Number, default: 1500 })
  readonly timeout!: number

  get localizedText(): string {
    if (this.type !== 'error') return this.text
    return localizeKlippyMessage(this.text, this.$i18n.locale, (key, values) =>
      this.$t(key, values).toString()
    )
  }
}
</script>

<style lang="scss" scoped>
:deep(.v-snack__wrapper .v-snack__content) {
  overflow: hidden;
  overflow-wrap: break-word;
}
</style>
