<template>
  <collapsable-card
    :title="`${$t('app.klippy.title')}: ${localizedState}`"
    icon="$error"
    icon-color="error"
  >
    <v-card-text>
      <v-row>
        <v-col
          cols="12"
          sm="auto"
        >
          <system-control />
        </v-col>
        <v-col
          cols="12"
          sm=""
        >
          <v-row>
            <v-col
              v-if="printerPoweredOff"
              cols="12"
            >
              <v-alert
                text
                dense
                type="error"
                class="ma-0"
              >
                <span class="text-pre-wrap">{{ $t('app.general.error.printer_powered_off') }}</span>
              </v-alert>
            </v-col>
            <v-col
              v-else-if="klippyStateMessage !== 'Printer is ready'"
              cols="12"
            >
              <v-alert
                text
                dense
                type="error"
                class="ma-0"
              >
                <span class="text-pre-wrap">{{ localizedMessage }}</span>
                <details
                  v-if="showOriginalMessage"
                  class="mt-2"
                >
                  <summary>{{ $t('app.klippy.original_message') }}</summary>
                  <span class="text-pre-wrap">{{ klippyStateMessage }}</span>
                </details>
              </v-alert>
            </v-col>
            <v-col
              v-if="hasWarnings"
              cols="12"
            >
              <app-warnings />
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </v-card-text>
  </collapsable-card>
</template>

<script lang="ts">
import { Component, Mixins } from 'vue-property-decorator'
import StateMixin from '@/mixins/state'
import { getKlippyStateKey, localizeKlippyMessage } from '@/util/klippy-status'

@Component({})
export default class KlippyStatusCard extends Mixins(StateMixin) {
  get localizedState(): string {
    const key = getKlippyStateKey(this.klippyState)

    return key ? this.$t(key).toString() : this.klippyState
  }

  get localizedMessage(): string {
    return localizeKlippyMessage(this.klippyStateMessage, this.$i18n.locale, (key, values) =>
      this.$t(key, values).toString()
    )
  }

  get showOriginalMessage(): boolean {
    return this.$i18n.locale === 'zh-CN' && this.localizedMessage !== this.klippyStateMessage
  }
}
</script>
