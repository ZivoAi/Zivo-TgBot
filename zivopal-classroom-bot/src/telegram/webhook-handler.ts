import { Context, Bot } from 'grammy';
import { logger } from '../logger';
import { CoreTutorClient, CoreTutorError, PrivateIdentity } from '../clients/core-tutor';
import { parseTutorQuestion, parseTutorPreference, tutorLocaleNames, tutorCopy, tutorLanguageHelp, type TutorLocale } from './tutor-language';

export class TelegramWebhookHandler {
  private bot: Bot;
  private core = new CoreTutorClient();

  constructor(botToken: string) {
    this.bot = new Bot(botToken, { client: { timeoutSeconds: 10 } });
    this.setupHandlers();
  }

  /**
   * Setup message handlers
   */
  private setupHandlers(): void {
    this.bot.command(['start', 'help'], async ctx => {
      if (!this.identity(ctx)) return;
      const locale = await this.interfaceLocale(ctx);
      const help = tutorCopy[locale].help;
      await ctx.reply(process.env.ZIVO_LANGUAGE_ENABLED === 'true' ? help + '\n\n' + tutorLanguageHelp(locale) : help);
    });
    this.bot.command('language', async ctx => {
      const identity = this.identity(ctx);
      if (!identity) return;
      if (process.env.ZIVO_LANGUAGE_ENABLED !== 'true') { await ctx.reply('Language selection is not enabled yet.'); return; }
      const request = parseTutorQuestion(String(ctx.match ?? ''));
      if (!request) {
        const preference = parseTutorPreference(String(ctx.match ?? ''));
        if (!preference) { await ctx.reply(tutorLanguageHelp(await this.interfaceLocale(ctx))); return; }
        try {
          const saved = await this.core.preferences(identity,{updateId:String(ctx.update.update_id),responseLanguage:preference.locale});
          await ctx.reply(tutorCopy[saved.display].preferenceSaved.replace('{language}',tutorLocaleNames[saved.response]));
        } catch(error) {
          await ctx.reply(await this.tutorError(ctx,error,'aiUnavailable'));
        }
        return;
      }
      try {
        await ctx.reply(await this.core.chat(identity, String(ctx.update.update_id), request.question, request.locale));
      } catch (error) {
        await ctx.reply(await this.tutorError(ctx, error, 'aiUnavailable'));
      }
    });
    this.bot.command('identity', async ctx => {
      if (!this.identity(ctx)) return;
      await ctx.reply(tutorCopy[await this.interfaceLocale(ctx)].identity.replace('{id}', String(ctx.from?.id)));
    });
    this.bot.command('link', async ctx => {
      const identity = this.identity(ctx);
      if (!identity) return;
      const code = String(ctx.match ?? '').trim();
      if (!/^[A-Za-z0-9_-]{43}$/.test(code)) {
        await ctx.reply(tutorCopy[await this.interfaceLocale(ctx)].badCode);
        return;
      }
      try {
        await this.core.link(identity, code);
      } catch (error) {
        await ctx.reply(await this.tutorError(ctx, error, 'linkUnavailable'));
        return;
      }
      await ctx.reply(tutorCopy[await this.interfaceLocale(ctx)].confirm.replace('{id}', identity.telegramUserId));
    });
    this.bot.on('message:text', async ctx => {
      const identity = this.identity(ctx);
      if (!identity || ctx.message.text.startsWith('/')) return;
      let reply: string;
      try {
        reply = await this.core.chat(identity, String(ctx.update.update_id), ctx.message.text);
      } catch (error) {
        await ctx.reply(await this.tutorError(ctx, error, 'aiUnavailable'));
        return;
      }
      await ctx.reply(reply); // Plain text, never untrusted HTML/Markdown.
    });
    this.bot.on('message', async ctx => {
      if (!this.identity(ctx)) return;
      await ctx.reply(tutorCopy[await this.interfaceLocale(ctx)].writtenOnly);
    });
  }

  private async interfaceLocale(ctx: Context): Promise<TutorLocale> {
    const identity = this.identity(ctx);
    if (process.env.ZIVO_LANGUAGE_ENABLED !== 'true' || !identity) return 'en';
    try { return (await this.core.preferences(identity)).display; }
    catch { return 'en'; } // Unlinked, unavailable or unreviewed locale: safe English.
  }

  private async tutorError(ctx: Context, error: unknown, fallback: 'aiUnavailable' | 'linkUnavailable') {
    const locale = await this.interfaceLocale(ctx);
    return locale === 'en' && error instanceof CoreTutorError ? error.message : tutorCopy[locale][fallback];
  }

  private identity(ctx: Context): PrivateIdentity | null {
    if (ctx.chat?.type !== 'private' || !ctx.from || ctx.from.is_bot ||
        ctx.chat.id !== ctx.from.id || !Number.isSafeInteger(ctx.from.id) || !Number.isSafeInteger(ctx.me.id)) return null;
    return { botId: String(ctx.me.id), telegramUserId: String(ctx.from.id), chatId: String(ctx.chat.id), chatType: 'private', messageDate: ctx.message?.date ?? 0 };
  }

  /**
   * Get the bot instance (for middleware setup)
   */
  public getBot(): Bot {
    return this.bot;
  }

  /**
   * Handle incoming webhook updates
   */
  public async handleUpdate(update: unknown): Promise<void> {
    try {
      await this.bot.init();
      await this.bot.handleUpdate(update as Parameters<Bot['handleUpdate']>[0]);
    } catch (error) {
      logger.error('Telegram update processing failed');
      throw new Error('Telegram update processing failed');
    }
  }
}
