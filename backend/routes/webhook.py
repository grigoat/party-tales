import logging

from flask import Blueprint, request, jsonify

from html import escape

from config import CHAT_ID, CHAT_IDS
from telegram.client import verify_webhook, answer_callback, tg_send
from telegram.handlers import handle_message, handle_callback

logger = logging.getLogger(__name__)

webhook_bp = Blueprint('webhook', __name__)


def _report_stranger(chat, text):
    cid = chat.get('id')
    name = ' '.join(x for x in (chat.get('first_name'), chat.get('last_name')) if x) or chat.get('title') or '?'
    user = chat.get('username')
    who = escape(name) + (f' (@{escape(user)})' if user else '')
    logger.info('message from unknown chat %s: %s', cid, name)
    tg_send(cid, f'Это служебный бот PARTY TALES.\nВаш ID: <code>{cid}</code>\nПередайте его администратору, чтобы получать заявки.')
    tg_send(CHAT_ID, f'Боту написал новый человек: <b>{who}</b>\nID: <code>{cid}</code>\nСообщение: {escape(text or "-")}')


@webhook_bp.route('/telegram-webhook', methods=['POST'])
def telegram_webhook():
    if not verify_webhook(request):
        return jsonify({'error': 'forbidden'}), 403

    update = request.get_json(silent=True) or {}
    message = update.get('message') or {}
    callback_query = update.get('callback_query') or {}

    # Only the managers listed in TG_CHAT_ID may use the bot. Anyone else gets
    # their ID back, and the owner is told who knocked (to add a new manager:
    # append that ID to TG_CHAT_ID on Railway).
    sender_chat = (callback_query.get('message') or {}).get('chat') or message.get('chat') or {}
    sender_id = sender_chat.get('id')
    if CHAT_IDS and sender_id and str(sender_id) not in CHAT_IDS:
        try:
            _report_stranger(sender_chat, message.get('text', ''))
        except Exception as e:
            logger.exception('stranger report error: %s', e)
        return 'ok', 200

    if callback_query:
        cq_id = callback_query.get('id', '')
        chat = callback_query.get('message', {}).get('chat') or {}
        message_id = callback_query.get('message', {}).get('message_id')
        chat_id = chat.get('id')
        callback_data = callback_query.get('data', '')

        # Always stop the button's spinner first, then do the work. Any error in
        # processing must not turn into a 500 (Telegram would retry forever and
        # the button keeps loading).
        answer_callback(cq_id)
        try:
            if chat_id and callback_data:
                handle_callback(chat_id, callback_data, message_id=message_id)
        except Exception as e:
            logger.exception('callback handling error: %s', e)
        return 'ok', 200

    if message:
        chat = message.get('chat') or {}
        chat_id = chat.get('id')
        text = message.get('text', '').strip()
        if text and chat_id:
            try:
                handle_message(chat_id, text)
            except Exception as e:
                logger.exception('message handling error: %s', e)

    return 'ok', 200
