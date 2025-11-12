import * as Asana from 'asana';
import type { TimeEntry } from '@shared/schema';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings?.settings?.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings?.settings?.access_token ?? connectionSettings?.settings?.oauth?.credentials?.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=asana',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings?.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Asana not connected');
  }
  return accessToken;
}

export async function getAsanaApiInstances() {
  const accessToken = await getAccessToken();
  
  const client = Asana.ApiClient.instance;
  const token = client.authentications['token'];
  token.accessToken = accessToken;

  return {
    tasksApi: new Asana.TasksApi(),
    projectsApi: new Asana.ProjectsApi(),
    usersApi: new Asana.UsersApi(),
    workspacesApi: new Asana.WorkspacesApi()
  };
}

export async function fetchTimeEntriesFromAsana(from?: Date, to?: Date): Promise<TimeEntry[]> {
  try {
    const { tasksApi, projectsApi, workspacesApi } = await getAsanaApiInstances();
    
    const workspaces = await workspacesApi.getWorkspaces({});
    if (!workspaces.data || workspaces.data.length === 0) {
      console.log('No workspaces found in Asana');
      return [];
    }
    
    const workspaceGid = workspaces.data[0].gid!;
    
    const projectsResponse = await projectsApi.getProjects({
      workspace: workspaceGid,
      opt_fields: 'name'
    });

    if (!projectsResponse.data || projectsResponse.data.length === 0) {
      console.log('No projects found in Asana workspace');
      return [];
    }

    const targetProject = projectsResponse.data.find(p => 
      p.name === 'Status Proyectos Imple Técnica'
    );

    if (!targetProject || !targetProject.gid) {
      console.log('Project "Status Proyectos Imple Técnica" not found in Asana workspace');
      return [];
    }

    console.log(`Found target project: ${targetProject.name} (${targetProject.gid})`);

    const timeEntries: TimeEntry[] = [];
    const project = targetProject;

    let offset: string | undefined = undefined;
    let hasMore = true;

    while (hasMore) {
      const tasksResponse = await tasksApi.getTasks({
        project: project.gid,
        opt_fields: 'name,assignee.name,completed_at,modified_at,projects.name,notes,custom_fields',
        completed_since: from ? from.toISOString() : undefined,
        limit: 100,
        offset: offset,
      });

      if (!tasksResponse.data || tasksResponse.data.length === 0) {
        break;
      }

      for (const task of tasksResponse.data) {
        if (!task.gid) continue;

        const taskDetails = await tasksApi.getTask(task.gid, {
          opt_fields: 'name,assignee.name,completed_at,modified_at,projects.name,notes,custom_fields'
        });

        const taskData = taskDetails.data;
      
        if (!taskData.assignee?.name) continue;

        let hours = 0;
        let clientId = 'Sin Cliente';
        
        if (taskData.custom_fields && Array.isArray(taskData.custom_fields)) {
          const hoursField = taskData.custom_fields.find((field: any) => 
            field.name === 'Tiempo Invertido (PMs)'
          );
          
          const clientField = taskData.custom_fields.find((field: any) => 
            field.name === 'ID Cliente'
          );
          
          if (hoursField?.number_value) {
            hours = hoursField.number_value;
          } else if (hoursField?.text_value) {
            hours = parseFloat(hoursField.text_value) || 0;
          }
          
          if (clientField?.text_value) {
            clientId = clientField.text_value;
          } else if (clientField?.enum_value?.name) {
            clientId = clientField.enum_value.name;
          }
        }

        if (hours === 0) {
          continue;
        }

        const taskDate = new Date(taskData.completed_at || taskData.modified_at || new Date());
        
        if (from && taskDate < from) continue;
        if (to && taskDate > to) continue;

        const asanaTaskUrl = `https://app.asana.com/0/${project.gid}/${taskData.gid}`;

        const timeEntry: TimeEntry = {
          id: taskData.gid!,
          pmName: taskData.assignee.name,
          date: taskDate,
          project: clientId,
          hours: hours,
          notes: taskData.notes || undefined,
          asanaLink: asanaTaskUrl
        };

        timeEntries.push(timeEntry);
      }

      if (tasksResponse.next_page && tasksResponse.next_page.offset) {
        offset = tasksResponse.next_page.offset;
      } else {
        hasMore = false;
      }
    }

    console.log(`Successfully fetched ${timeEntries.length} time entries from Asana`);
    return timeEntries;
  } catch (error) {
    console.error('Error fetching data from Asana:', error);
    throw error;
  }
}
