import type { TimeEntry } from '@shared/schema';

const PIPEFY_API_URL = 'https://api.pipefy.com/graphql';
const PIPE_ID = 302700898;

interface PipefyCard {
  id: string;
  title: string;
  assignees: Array<{
    name: string;
    email: string;
  }>;
  fields: Array<{
    name: string;
    value?: string;
    date_value?: string;
  }>;
  child_relations?: Array<{
    name: string;
    cards: Array<{
      id: string;
      title: string;
      fields: Array<{
        name: string;
        value?: string;
        float_value?: number;
      }>;
    }>;
  }>;
}

async function makePipefyRequest(query: string): Promise<any> {
  const token = process.env.PIPEFY_TOKEN;
  
  if (!token) {
    throw new Error('PIPEFY_TOKEN not found in environment variables');
  }

  const response = await fetch(PIPEFY_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ query })
  });

  if (!response.ok) {
    throw new Error(`Pipefy API error: ${response.statusText}`);
  }

  const data = await response.json();
  
  if (data.errors) {
    console.error('Pipefy GraphQL errors:', data.errors);
    throw new Error(`Pipefy GraphQL error: ${data.errors[0]?.message || 'Unknown error'}`);
  }

  return data.data;
}

async function fetchAllCards(): Promise<PipefyCard[]> {
  const allCards: PipefyCard[] = [];
  let hasNextPage = true;
  let cursor: string | null = null;
  let pageCount = 0;

  while (hasNextPage && pageCount < 10) {
    const afterClause = cursor ? `, after: "${cursor}"` : '';
    
    console.log(`Fetching page ${pageCount + 1} from Pipefy...`);
    
    const query = `
      {
        allCards(pipeId: ${PIPE_ID}, first: 30${afterClause}) {
          edges {
            node {
              id
              title
              assignees {
                name
                email
              }
              fields {
                name
                value
                date_value
              }
              child_relations {
                name
                cards {
                  id
                  title
                  fields {
                    name
                    value
                    float_value
                  }
                }
              }
            }
            cursor
          }
          pageInfo {
            endCursor
            hasNextPage
          }
        }
      }
    `;

    const data = await makePipefyRequest(query);
    pageCount++;
    
    if (data.allCards?.edges) {
      for (const edge of data.allCards.edges) {
        if (edge.node) {
          allCards.push(edge.node);
        }
      }
    }

    hasNextPage = data.allCards?.pageInfo?.hasNextPage || false;
    cursor = data.allCards?.pageInfo?.endCursor || null;
    
    console.log(`Fetched ${allCards.length} cards so far...`);
  }

  console.log(`Total cards fetched: ${allCards.length}`);
  return allCards;
}

export async function fetchTimeEntriesFromPipefy(from?: Date, to?: Date): Promise<TimeEntry[]> {
  try {
    console.log('Fetching cards from Pipefy pipe:', PIPE_ID);
    
    const cards = await fetchAllCards();
    console.log(`Fetched ${cards.length} cards from Pipefy`);

    const timeEntries: TimeEntry[] = [];
    let cardsWithoutAssignees = 0;
    let cardsWithoutDate = 0;
    let cardsWithoutHoras = 0;

    for (const card of cards) {
      if (!card.assignees || card.assignees.length === 0) {
        cardsWithoutAssignees++;
        continue;
      }

      const pmName = card.assignees[0].name;

      const horasRelation = card.child_relations?.find(r => r.name === 'Horas Invertidas');
      
      if (!horasRelation || !horasRelation.cards || horasRelation.cards.length === 0) {
        cardsWithoutHoras++;
        continue;
      }

      for (const childCard of horasRelation.cards) {
        const childDateField = childCard.fields?.find(f => f.name === 'Fecha');
        let entryDate: Date | null = null;
        
        if (childDateField?.value) {
          const parts = childDateField.value.split('/');
          if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            entryDate = new Date(year, month, day);
          }
        }

        if (!entryDate || isNaN(entryDate.getTime())) {
          cardsWithoutDate++;
          continue;
        }

        if (from && entryDate < from) continue;
        if (to && entryDate > to) continue;
        
        const horasField = childCard.fields?.find(f => f.name === 'Horas');
        let hours = 0;
        
        if (horasField?.float_value) {
          hours = horasField.float_value;
        } else if (horasField?.value) {
          hours = parseFloat(horasField.value) || 0;
        }

        if (hours <= 0) continue;

        const childCommentField = childCard.fields?.find(f => f.name === 'Comentario');
        const notes = childCommentField?.value || childCard.title || '';
        
        const project = card.title || 'Sin Proyecto';

        timeEntries.push({
          id: `${card.id}-${childCard.id}`,
          pmName,
          date: entryDate,
          project,
          hours,
          notes,
          asanaLink: null,
          pipefyLink: `https://app.pipefy.com/pipes/${PIPE_ID}/cards/${card.id}`
        });
      }
    }

    console.log(`Processed ${timeEntries.length} time entries from Pipefy`);
    console.log(`Stats: ${cardsWithoutAssignees} cards without assignees, ${cardsWithoutDate} cards without date, ${cardsWithoutHoras} cards without Horas Invertidas relation`);
    
    if (timeEntries.length === 0 && cards.length > 0) {
      console.log('Sample card structure (first card):');
      const sampleCard = cards[0];
      console.log('- Assignees:', sampleCard.assignees?.length || 0);
      console.log('- Fields:', sampleCard.fields?.map(f => f.name).join(', '));
      console.log('- Child relations:', sampleCard.child_relations?.map(r => r.name).join(', '));
    }
    
    return timeEntries;

  } catch (error) {
    console.error('Error fetching data from Pipefy:', error);
    throw error;
  }
}
