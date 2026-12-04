package expo.modules.consipausa

import android.content.Context
import android.content.res.Configuration
import java.util.Locale

/** O idioma escolhido no app continua disponível para serviços e alarmes sem o JS aberto. */
internal object IdiomaNativo {
  fun contexto(context: Context): Context {
    val idioma = Preferencias(context).idioma
    val configuracao = Configuration(context.resources.configuration)
    configuracao.setLocale(Locale.forLanguageTag(idioma))
    return context.createConfigurationContext(configuracao)
  }
}
