import { Component, ViewChild, ElementRef, AfterViewChecked, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatService } from './chat.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements AfterViewChecked, OnInit {
  messages: Message[] = [];
  inputMessage: string = '';
  selectedModel: string = 'llama3-70b-8192';
  conversationId: string | null = null;
  currentTheme: 'dark' | 'cyber' | 'neon' | 'light' = 'cyber';
  isTyping: boolean = false;
  models: { value: string; label: string; icon: string }[] = [
    { value: 'llama3-70b-8192', label: 'Llama 3 70B', icon: '🦙' },
    { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B', icon: '🌟' },
    { value: 'gemma-7b-it', label: 'Gemma 7B IT', icon: '💎' }
  ];

  themes = [
    { name: 'cyber', label: 'Cyber', icon: '🔮' },
    { name: 'neon', label: 'Neon', icon: '⚡' },
    { name: 'dark', label: 'Dark', icon: '🌙' },
    { name: 'light', label: 'Light', icon: '☀️' }
  ];

  @ViewChild('messagesEnd') messagesEnd!: ElementRef;
  @ViewChild('chatArea') chatArea!: ElementRef;

  constructor(private chatService: ChatService) { }

  ngOnInit() {
    this.loadTheme();
    this.initializeParticles();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  loadTheme(): void {
    const savedTheme = localStorage.getItem('chat-theme') as any;
    if (savedTheme && this.themes.find(t => t.name === savedTheme)) {
      this.currentTheme = savedTheme;
    }
    document.documentElement.setAttribute('data-theme', this.currentTheme);
  }

  changeTheme(themeName: string): void {
    this.currentTheme = themeName as any;
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    localStorage.setItem('chat-theme', this.currentTheme);

    // Add theme transition effect
    document.body.classList.add('theme-transitioning');
    setTimeout(() => {
      document.body.classList.remove('theme-transitioning');
    }, 500);
  }

  scrollToBottom(): void {
    try {
      if (this.messagesEnd) {
        this.messagesEnd.nativeElement.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }

  async sendMessage(): Promise<void> {
    if (!this.inputMessage.trim() || this.isTyping) return;

    const userMessage: Message = {
      role: 'user',
      content: this.inputMessage.trim(),
      timestamp: new Date()
    };

    this.messages.push(userMessage);
    const messageToSend = this.inputMessage.trim();
    this.inputMessage = '';
    this.isTyping = true;

    try {
      let assistantMessage = '';
      let assistantMessageObj: Message | null = null;

      await this.chatService.sendMessage(
        messageToSend,
        this.selectedModel,
        this.conversationId,
        (chunk: string) => {
          // Stop processing if chunk is "[DONE]"
          if (chunk.trim() === "[DONE]") {
            return; // Ignore it
          }

          // If chunk is JSON containing conversation_id
          if (chunk.trim().startsWith("{") && chunk.trim().endsWith("}")) {
            try {
              const meta = JSON.parse(chunk);
              if (meta.conversation_id) {
                this.conversationId = meta.conversation_id;
              }
            } catch (e) {
              console.error("Failed to parse metadata chunk", e);
            }
            return; // Don't append this to the message content
          }

          // Trim the incoming chunk
          const cleanedChunk = chunk.trim();

          // Add space if necessary
          if (
            assistantMessage.length > 0 &&
            !assistantMessage.endsWith(' ') &&
            !['.', ',', '!', '?'].includes(cleanedChunk) &&
            !cleanedChunk.startsWith(' ')
          ) {
            assistantMessage += ' ';
          }

          assistantMessage += cleanedChunk;

          console.log(assistantMessage);

          if (!assistantMessageObj) {
            assistantMessageObj = {
              role: 'assistant',
              content: assistantMessage,
              timestamp: new Date()
            };
            this.messages.push(assistantMessageObj);
          } else {
            assistantMessageObj.content = assistantMessage;
          }

          this.scrollToBottom();
        }
      );



      this.isTyping = false;
    } catch (error: any) {
      console.error('Error:', error);
      this.isTyping = false;

      const errorMessage: Message = {
        role: 'assistant',
        content: `❌ Error: ${error.message || 'Failed to send message'}`,
        timestamp: new Date()
      };
      this.messages.push(errorMessage);
    }
  }

  handleKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  autoResize(event: any): void {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  }

  clearChat(): void {
    this.messages = [];
    this.conversationId = null;
  }

  initializeParticles(): void {
    setInterval(() => {
      this.createParticle();
    }, 2000);
  }

  createParticle(): void {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 3 + 's';
    particle.style.animationDuration = (3 + Math.random() * 2) + 's';

    document.body.appendChild(particle);

    setTimeout(() => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
    }, 6000);
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}