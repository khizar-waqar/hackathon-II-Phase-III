from sqlmodel import Session, select
from typing import Optional, List, Dict, Any
from ..models.message import Message, MessageCreate, MessageResponse
from ..utils.logger import logger


class MessageService:
    """Service for managing messages"""

    @staticmethod
    def create_message_entry(
        database_session: Session,
        conversation_id: str,
        user_id: str,
        role: str,
        content: str,
        tool_calls: Optional[List[Dict[str, Any]]] = None
    ) -> Message:
        """Create a new message in a conversation"""
        message_entity = Message(
            conversation_id=conversation_id,
            user_id=user_id,
            role=role,
            content=content,
            tool_calls=tool_calls
        )
        database_session.add(message_entity)
        database_session.commit()
        database_session.refresh(message_entity)
        logger.info(f"Created message: id={message_entity.id}, conversation_id={conversation_id}, role={role}")
        return message_entity

    @staticmethod
    def fetch_conversation_messages(
        database_session: Session,
        conversation_id: str,
        user_id: str,
        limit: int = 100
    ) -> List[Message]:
        """Get all messages for a conversation, ensuring user owns the conversation"""
        query_statement = select(Message).where(
            Message.conversation_id == conversation_id,
            Message.user_id == user_id
        ).order_by(Message.created_at.asc()).limit(limit)
        message_collection = database_session.exec(query_statement).all()
        return list(message_collection)

    @staticmethod
    def fetch_message_by_id(database_session: Session, message_id: str, user_id: str) -> Optional[Message]:
        """Get a message by ID, ensuring it belongs to the user"""
        query_statement = select(Message).where(
            Message.id == message_id,
            Message.user_id == user_id
        )
        message_entity = database_session.exec(query_statement).first()
        return message_entity
