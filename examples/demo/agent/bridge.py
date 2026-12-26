"""Registration example for the static analyzer. No SDK installation required."""

import json
from maa.agent.agent_server import AgentServer
from maa.custom_action import CustomAction


@AgentServer.custom_action("FollowUp")
class FollowUp(CustomAction):
    def run(self, context, argv):
        params = json.loads(argv.custom_action_param)
        for entry in params["steps"]:
            context.run_task(entry)
        return True
