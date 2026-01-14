import { useState } from 'react';
import { LeadModal } from '@/components/leads/LeadModal';
import { initialKAMs} from '@/data/mockData';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, Send, UserPlus, Mail } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

/* ---------------- Types ---------------- */
type Channel = 'facebook' | 'whatsapp' | 'email';

type BusinessAccount = {
  id: string;
  name: string;
  channel: Channel;
  logo: string;
};

type Message = {
  id: string;
  sender: 'user' | 'page';
  text: string;
  timestamp: string;
};

type Conversation = {
  id: string;
  name: string;
  isLead: boolean;
  channel: Channel;
  businessId: string;
  messages: Message[];
};

/* ---------------- Business Accounts ---------------- */
const businessAccounts: BusinessAccount[] = [
  // Facebook
  { id: 'ROL', name: 'Race Online Ltd.', channel: 'facebook', logo: '/logos/ROL.png' },
  { id: 'Earth', name: 'Earth Telecom', channel: 'facebook', logo: '/logos/earth.png' },
  { id: 'DC', name: 'Dhaka COLO', channel: 'facebook', logo: '/logos/DC.jpg' },
  { id: 'Orbit', name: 'Orbit Internet', channel: 'facebook', logo: '/logos/orbit.png' },
  { id: 'CreativeBd', name: 'Creative BD', channel: 'facebook', logo: '/logos/CreativeBD.png' },
  { id: 'Ocloud', name: 'Ocloud', channel: 'facebook', logo: '/logos/Ocloud.jpg' },

  // WhatsApp
  { id: 'wa-ROL', name: 'Race Online Ltd.', channel: 'whatsapp', logo: '/logos/ROL.png' },
  { id: 'wa-Earth', name: 'Earth Telecom', channel: 'whatsapp', logo: '/logos/earth.png' },
  { id: 'wa-DC', name: 'Dhaka COLO', channel: 'whatsapp', logo: '/logos/DC.jpg' },
  { id: 'wa-Orbit', name: 'Orbit Internet', channel: 'whatsapp', logo: '/logos/orbit.png' },
  { id: 'wa-CreativeBd', name: 'Creative BD', channel: 'whatsapp', logo: '/logos/CreativeBD.png' },
  { id: 'wa-Ocloud', name: 'Ocloud', channel: 'whatsapp', logo: '/logos/Ocloud.jpg' },

  // Email
  { id: 'em-ROL', name: 'Race Online Ltd.', channel: 'email', logo: '/logos/ROL.png' },
  { id: 'em-Earth', name: 'Earth Telecom', channel: 'email', logo: '/logos/earth.png' },
  { id: 'em-DC', name: 'Dhaka COLO', channel: 'email', logo: '/logos/DC.jpg' },
  { id: 'em-Orbit', name: 'Orbit Internet', channel: 'email', logo: '/logos/orbit.png' },
  { id: 'em-CreativeBd', name: 'Creative BD', channel: 'email', logo: '/logos/CreativeBD.png' },
  { id: 'em-Ocloud', name: 'Ocloud', channel: 'email', logo: '/logos/Ocloud.jpg' },
];

/* ---------------- Mock Conversations ---------------- */
const mockConversations: Conversation[] = [
  // Facebook
  {
    id: 'fb-1',
    name: 'Rahim Ahmed',
    isLead: false,
    channel: 'facebook',
    businessId: 'ROL',
    messages: [
      { id: 'm1', sender: 'user', text: 'Hi, need pricing info', timestamp: '10:30 AM' },
      { id: 'm2', sender: 'page', text: 'Sure, which package?', timestamp: '10:31 AM' },
    ],
  },

  // WhatsApp
  {
    id: 'wa-1',
    name: 'Karim Khan',
    isLead: true,
    channel: 'whatsapp',
    businessId: 'wa-ROL',
    messages: [
      { id: 'm1', sender: 'user', text: 'Do you have corporate plans?', timestamp: 'Yesterday' },
      { id: 'm2', sender: 'page', text: 'Yes, I’ll share details', timestamp: 'Yesterday' },
    ],
  },

  // Email – ROL
  {
    id: 'em-1',
    name: 'javed@company.com',
    isLead: true,
    channel: 'email',
    businessId: 'em-ROL',
    messages: [
      {
        id: 'm1',
        sender: 'user',
        text: 'Subject: Internet Down\n\nHello Support,\nMy connection has been down since morning.',
        timestamp: 'Today 9:10 AM',
      },
      {
        id: 'm2',
        sender: 'page',
        text: 'Hello Javed,\n\nThanks for contacting us. Please share your customer ID.',
        timestamp: 'Today 9:20 AM',
      },
    ],
  },

  // Email – Sales
  {
    id: 'em-2',
    name: 'procurement@enterprise.com',
    isLead: false,
    channel: 'email',
    businessId: 'em-DC',
    messages: [
      {
        id: 'm1',
        sender: 'user',
        text: 'Subject: Dedicated Bandwidth Pricing\n\nPlease share pricing for 200 Mbps dedicated link.',
        timestamp: 'Yesterday',
      },
      {
        id: 'm2',
        sender: 'page',
        text: 'Thanks for reaching out.\n\nOur sales team will contact you shortly.',
        timestamp: 'Yesterday',
      },
    ],
  },
];

/* ---------------- Page ---------------- */
export default function SocialInboxPage() {
  const [conversations, setConversations] = useState(mockConversations);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [activeChannel, setActiveChannel] = useState<Channel>('facebook');
  const [activeBusinessId, setActiveBusinessId] = useState('ROL');
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);

  const filteredConversations = conversations.filter(
    c => c.channel === activeChannel && c.businessId === activeBusinessId
  );

  const sendMessage = () => {
    if (!activeConversation || !messageInput.trim()) return;

    const newMessage: Message = {
      id: crypto.randomUUID(),
      sender: 'page',
      text: messageInput,
      timestamp: 'Now',
    };

    setConversations(prev =>
      prev.map(c =>
        c.id === activeConversation.id
          ? { ...c, messages: [...c.messages, newMessage] }
          : c
      )
    );

    setMessageInput('');
  };

  const convertToLead = () => {
    if (!activeConversation) return;

    setConversations(prev =>
      prev.map(c =>
        c.id === activeConversation.id ? { ...c, isLead: true } : c
      )
    );

    toast({
      title: 'Converted to Lead',
      description: 'User has been converted to lead.',
    });

    setIsLeadModalOpen(false);
  };

  return (
    <div className="page-container h-[calc(100vh-80px)]">

      {/* Business Selector */}
      <div className="px-4 pt-4">
        <div className="flex gap-2 pb-3">
          {businessAccounts
            .filter(b => b.channel === activeChannel)
            .map(b => (
              <button
                key={b.id}
                onClick={() => {
                  setActiveBusinessId(b.id);
                  setActiveConversation(null);
                }}
                className={`flex-1 flex flex-col items-center gap-1 rounded-md border p-2
                  ${activeBusinessId === b.id ? 'border-primary bg-primary/10' : 'hover:bg-muted'}`}
              >
                <div className="h-14 w-14 bg-white rounded-md flex items-center justify-center">
                  <img src={b.logo} alt={b.name} className="object-contain h-full w-full" />
                </div>
                <span className="text-[11px] truncate">{b.name}</span>
              </button>
            ))}
        </div>
      </div>

      {/* Channel Toggle */}
      <div className="flex gap-2 px-4 pb-4">
        {(['facebook', 'whatsapp', 'email'] as Channel[]).map(ch => (
          <Button
            key={ch}
            variant={activeChannel === ch ? 'default' : 'outline'}
            onClick={() => {
              setActiveChannel(ch);
              const firstBiz = businessAccounts.find(b => b.channel === ch);
              setActiveBusinessId(firstBiz?.id || '');
              setActiveConversation(null);
            }}
          >
            {ch === 'email' ? 'Email' : ch.charAt(0).toUpperCase() + ch.slice(1)}
          </Button>
        ))}
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-12 gap-4 h-full px-4">

        {/* Inbox */}
        <Card className="col-span-12 lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {activeChannel === 'email' ? <Mail className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
              {activeChannel === 'email' ? 'Emails' : 'Messages'}
            </CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            <ScrollArea className="h-[70vh]">
              {filteredConversations.map(conv => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConversation(conv)}
                  className="w-full p-4 text-left hover:bg-muted"
                >
                  <div className="flex justify-between">
                    <p className="font-medium">{conv.name}</p>
                    {conv.isLead && <Badge>Lead</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {conv.messages.at(-1)?.text}
                  </p>
                </button>
              ))}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat / Email View */}
        <Card className="col-span-12 lg:col-span-8 flex flex-col">
          {activeConversation ? (
            <>
              <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle>{activeConversation.name}</CardTitle>
                {!activeConversation.isLead && (
                  <Button size="sm" onClick={() => setIsLeadModalOpen(true)}>
                    <UserPlus className="h-4 w-4 mr-1" />
                    Convert
                  </Button>
                )}
              </CardHeader>

              <CardContent className="flex flex-col flex-1">
                <ScrollArea className="flex-1 mb-3">
                  {activeConversation.messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`mb-3 p-3 rounded-md text-sm
                        ${activeChannel === 'email'
                          ? 'border bg-background'
                          : msg.sender === 'page'
                            ? 'ml-auto bg-primary text-primary-foreground max-w-[70%]'
                            : 'bg-muted max-w-[70%]'}`}
                    >
                      {activeChannel === 'email' && (
                        <p className="text-xs text-muted-foreground mb-1">
                          {msg.sender === 'page' ? 'You' : activeConversation.name} • {msg.timestamp}
                        </p>
                      )}
                      {msg.text}
                    </div>
                  ))}
                </ScrollArea>

                <div className="flex gap-2">
                  <Input
                    value={messageInput}
                    onChange={e => setMessageInput(e.target.value)}
                    placeholder={activeChannel === 'email' ? 'Write an email...' : 'Type a message...'}
                  />
                  <Button onClick={sendMessage}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Select a conversation
            </div>
          )}
        </Card>
      </div>

      <LeadModal
        open={isLeadModalOpen}
        onOpenChange={setIsLeadModalOpen}
        editingLead={null}
        kams={initialKAMs}
        onSave={convertToLead}
      />
    </div>
  );
}
